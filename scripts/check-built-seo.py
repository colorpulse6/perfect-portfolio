"""Check the SEO markup a crawler receives after a Gatsby production build."""

import filecmp
from email.utils import parsedate_to_datetime
import json
import re
import unittest
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
from xml.etree import ElementTree

PUBLIC = Path(__file__).resolve().parents[1] / "public"
SITE = "https://nichalasbarnes.com"


class PublicationHTML(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.canonicals = []
        self.meta = {}
        self.graph = []
        self.title = ""
        self.capture = None
        self.in_head = False
        self.ids = Counter()
        self.fragments = set()
        self.links = set()
        self.h1_count = 0
        self.images = []
        self.videos = []
        self.feed(path.read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attrs):
        if tag == "head":
            self.in_head = True
        attrs = dict(attrs)
        if tag == "img":
            self.images.append(attrs)
        elif tag == "video":
            self.videos.append(attrs)
        if tag == "h1" and attrs.get("aria-hidden") != "true":
            self.h1_count += 1
        if attrs.get("id"):
            self.ids[attrs["id"]] += 1
        href = attrs.get("href") or ""
        if tag == "a" and href:
            self.links.add(href)
        if tag == "a" and href.startswith("#") and len(href) > 1:
            self.fragments.add(unquote(href[1:]))
        if not self.in_head:
            return
        if tag == "link" and attrs.get("rel") == "canonical":
            self.canonicals.append(attrs.get("href"))
        elif tag == "meta":
            self.meta[attrs.get("name") or attrs.get("property")] = attrs.get("content")
        elif tag == "title" or (tag == "script" and attrs.get("type") == "application/ld+json"):
            self.capture = tag

    def handle_data(self, data):
        if self.capture == "script":
            self.graph.extend(json.loads(data)["@graph"])
        elif self.capture == "title":
            self.title += data

    def handle_endtag(self, tag):
        if tag == "head":
            self.in_head = False
        if tag == self.capture:
            self.capture = None

    def of_type(self, name):
        return [node for node in self.graph if node.get("@type") == name]


class PublicationSEO(unittest.TestCase):
    def assert_canonical(self, page, url):
        self.assertEqual(page.canonicals, [url])
        self.assertEqual(page.meta["og:url"], url)

    def test_reading_links_have_fragment_targets(self):
        for path in (PUBLIC / "index.html", PUBLIC / "writing/index.html"):
            with self.subTest(file=path.relative_to(PUBLIC)):
                page = PublicationHTML(path)
                self.assertTrue(page.fragments)
                self.assertEqual(sorted(f for f in page.fragments if page.ids[f] != 1), [])

    def test_home_images(self):
        page = PublicationHTML(PUBLIC / "index.html")
        described = {img.get("src") for img in page.images if img.get("alt", "").strip()}
        self.assertTrue(described)
        for img in page.images:
            self.assertIn("alt", img)
            self.assertNotIn("data-src", img, "data-src is crawled as a lazy image URL by Ahrefs")
            if img.get("src"):
                self.assertIn(img["src"], described, "Image never described on homepage")
            if "data-source-file" in img:
                self.assertTrue(img["alt"].strip(), "Newsletter photo is missing its description")

    def test_project_preview_roles(self):
        # The El Form card plays a demo on hover. Its detail page uses a still.
        overview = PublicationHTML(PUBLIC / "projects/index.html")
        video, = [v for v in overview.videos if "elform-docs-dark" in v.get("src", "")]
        self.assertFalse(video.get("poster"), "The supplied El Form poster is itself a video")
        self.assertIn("sign-in", video.get("aria-label", ""))
        detail = PublicationHTML(PUBLIC / "projects/el-form/index.html")
        still, = [i for i in detail.images if "elform-landing" in i.get("src", "")]
        self.assertIn("form", still["alt"].lower())
        self.assertNotEqual(still["alt"], video["aria-label"])

    def test_share_image_text(self):
        page = PublicationHTML(PUBLIC / "index.html")
        self.assertEqual(page.meta["og:type"], "website")
        self.assertEqual((page.meta["og:image:width"], page.meta["og:image:height"]), ("1200", "630"))
        self.assertIn("Nichalas Barnes", page.meta["og:image:alt"])
        self.assertEqual(page.meta["twitter:image:alt"], page.meta["og:image:alt"])

    def test_project_share_images(self):
        home = PublicationHTML(PUBLIC / "index.html")
        # El Form's detail is a still. Polis Atlas plays a video but has a local still too.
        examples = {"el-form": "elform-landing.png", "polis-atlas": "polis-atlas.jpg"}
        covered = set()
        for file in sorted((PUBLIC / "projects").glob("*/index.html")):
            with self.subTest(project=file.parent.name):
                page = PublicationHTML(file)
                self.assertLessEqual(len(page.meta["description"]), 160, page.meta["description"])
                app, = page.of_type("SoftwareApplication")
                self.assertIn("operatingSystem", app)
                self.assertEqual(app.get("offers", {}).get("@type"), "Offer")
                self.assertEqual(app.get("offers", {}).get("price"), "0")
                self.assertEqual(app.get("offers", {}).get("priceCurrency"), "USD")
                url = page.meta["og:image"]
                self.assertEqual(url, page.meta["twitter:image"])
                self.assertEqual(page.meta["og:image:alt"], page.meta["twitter:image:alt"])
                if url == home.meta["og:image"]:
                    self.assertNotIn(file.parent.name, examples)
                    self.assertNotIn("screenshot", app)
                    self.assertEqual(page.meta["og:image:alt"], home.meta["og:image:alt"])
                    continue
                covered.add(file.parent.name)
                self.assertNotIn("og:image:width", page.meta)
                self.assertNotIn("og:image:height", page.meta)
                self.assertEqual(app["screenshot"], url)
                self.assertTrue(url.startswith(SITE + "/"))
                path = PUBLIC / unquote(urlsplit(url).path).lstrip("/")
                self.assertTrue(path.is_file(), path)
                self.assertNotIn(path.suffix.lower(), {".mp4", ".webm"})
                self.assertTrue(page.meta["og:image:alt"].strip())
                self.assertNotEqual(page.meta["og:image:alt"], home.meta["og:image:alt"])
                if file.parent.name in examples:
                    original = PUBLIC.parent / "src/images" / examples[file.parent.name]
                    self.assertTrue(filecmp.cmp(path, original, shallow=False), original.name)
        self.assertTrue(examples.keys() <= covered)

    def test_not_found(self):
        for file in ("404.html", "404/index.html"):
            with self.subTest(file=file):
                page = PublicationHTML(PUBLIC / file)
                self.assert_canonical(page, SITE + "/")
                self.assertIn("noindex", page.meta["robots"].lower().split(","))

    def test_collection_pages(self):
        for section, title in (("projects", "Projects"), ("writing", "Writing"), ("newsletter", "Newsletter")):
            with self.subTest(section=section):
                page = PublicationHTML(PUBLIC / section / "index.html")
                url = f"{SITE}/{section}/"
                self.assert_canonical(page, url)
                self.assertEqual(page.title, f"{title} | Nichalas Barnes")
                collection, = page.of_type("CollectionPage")
                self.assertEqual(collection["url"], url)
                self.assertTrue(collection["mainEntity"]["itemListElement"])

    def test_writing_lists_the_homepage_essays_and_each_full_story(self):
        home = PublicationHTML(PUBLIC / "index.html")
        writing = PublicationHTML(PUBLIC / "writing/index.html")
        essays = {link for link in home.links if urlsplit(link).hostname == "medium.com"
                  and len(urlsplit(link).path.strip("/").split("/")) > 1}
        self.assertTrue(essays)
        self.assertTrue(essays <= writing.links, essays - writing.links)
        collection, = writing.of_type("CollectionPage")
        entries = [row["item"] for row in collection["mainEntity"]["itemListElement"]]
        self.assertCountEqual((item["url"] for item in entries if item["@type"] == "Article"), essays)
        for item in entries:
            if item["@type"] == "CreativeWork":
                self.assertEqual(writing.ids[unquote(urlsplit(item["url"]).fragment)], 1)

    def test_sitemap_covers_generated_pages(self):
        robots = (PUBLIC / "robots.txt").read_text().splitlines()
        self.assertIn(f"Sitemap: {SITE}/sitemap-index.xml", robots)
        index = ElementTree.parse(PUBLIC / "sitemap-index.xml")
        shards = {SITE + "/" + file.name: file for file in PUBLIC.glob("sitemap-*.xml")}
        shard_links = [loc.text for loc in index.findall("{*}sitemap/{*}loc")]
        self.assertTrue(shard_links, "The sitemap index contains no shards")
        listed = []
        for link in shard_links:
            self.assertIn(link, shards)
            listed.extend(loc.text for loc in ElementTree.parse(shards[link]).findall("{*}url/{*}loc"))

        expected = set()
        for data_file in (PUBLIC / "page-data").rglob("page-data.json"):
            path = json.loads(data_file.read_text())["path"]
            self.assertTrue(path.startswith("/") and ".." not in path.split("/"), path)
            file = PUBLIC / path.lstrip("/")
            page = PublicationHTML(file / "index.html" if path.endswith("/") else file)
            if "noindex" not in page.meta.get("robots", "").lower():
                self.assertEqual(page.h1_count, 1, path)
                self.assert_canonical(page, SITE + path)
                expected.add(SITE + path)
        self.assertIn(SITE + "/writing/", expected)
        self.assertIn(SITE + "/newsletter/", expected)
        self.assertCountEqual(listed, expected)
        guide = (PUBLIC / "llms.txt").read_text()
        for url in re.findall(r"^- \[.*?\]\((https://[^)]+)\)", guide, re.MULTILINE):
            self.assertIn(url, expected)

    def test_newsletter_share_artwork(self):
        source = PUBLIC.parent / "content/newsletter"
        home = PublicationHTML(PUBLIC / "index.html")
        article_images = Counter()
        for file in sorted(source.glob("*/index.md")):
            week = file.parent.name.lower()
            with self.subTest(issue=week):
                _, fields, _ = file.read_text(encoding="utf-8").split("---", 2)
                hero = next((line[5:].strip().strip("\"'") for line in fields.splitlines()
                             if line.startswith("hero:")), "")
                page = PublicationHTML(PUBLIC / "newsletter" / week / "index.html")
                captions = {}
                for element in page.images:
                    if "gatsby-resp-image-image" in element.get("class", "").split():
                        name = Path(unquote(urlsplit(element["src"]).path)).name
                        alt = element["alt"]
                        captions.setdefault(name, alt)
                        article_images[(f"{file.parent.name}/img/{name}", alt)] += 1
                image = page.meta["og:image"]
                self.assertEqual(image, page.meta["twitter:image"])
                self.assertEqual(page.meta["og:image:alt"], page.meta["twitter:image:alt"])
                self.assertTrue(image.startswith(SITE + "/"))
                path = Path(unquote(urlsplit(image).path).lstrip("/"))
                self.assertTrue((PUBLIC / path).is_file(), path)
                post, = page.of_type("BlogPosting")
                if not hero or not captions.get(hero) or not (file.parent / "img" / hero).is_file():
                    for key in ("og:image", "og:image:alt", "og:image:width", "og:image:height"):
                        self.assertEqual(page.meta[key], home.meta[key])
                    self.assertNotIn("image", post)
                    continue
                self.assertNotEqual(image, SITE + "/og-card.png")
                self.assertTrue(filecmp.cmp(PUBLIC / path, file.parent / "img" / hero, shallow=False), hero)
                self.assertEqual(page.meta["og:image:alt"], captions[hero])
                structured = post["image"]
                self.assertEqual(structured.get("url") if isinstance(structured, dict) else structured, image)
                self.assertGreater(int(page.meta["og:image:width"]), 0)
                self.assertGreater(int(page.meta["og:image:height"]), 0)

        home_images = Counter((img["data-source-file"], img["alt"]) for img in home.images if "data-source-file" in img)
        self.assertEqual(home_images, article_images)

    def test_newsletter_issues(self):
        files = sorted((PUBLIC / "newsletter").glob("*/index.html"))
        self.assertTrue(files, "Build Gatsby before checking published issues")
        archive = PublicationHTML(PUBLIC / "newsletter/index.html")
        collection, = archive.of_type("CollectionPage")
        entries = [row["item"] for row in collection["mainEntity"]["itemListElement"]]
        self.assertCountEqual([item["url"] for item in entries],
                              [f"{SITE}/newsletter/{path.parent.name}/" for path in files])
        ids = {item["url"]: item["@id"] for item in entries}
        for path in files:
            with self.subTest(issue=path.parent.name):
                url = f"{SITE}/newsletter/{path.parent.name}/"
                page = PublicationHTML(path)
                self.assert_canonical(page, url)
                post, = page.of_type("BlogPosting")
                self.assertEqual(post["url"], url)
                self.assertEqual(post["@id"], ids[url])
                self.assertEqual(post["headline"], page.meta["og:title"])
                self.assertEqual(page.meta["og:type"], "article")
                self.assertEqual(page.meta["article:published_time"], post["datePublished"])
                self.assertEqual(post["description"], page.meta["description"])
                self.assertRegex(post["datePublished"], r"^\d{4}-\d{2}-\d{2}")
                self.assertIn(post["author"]["@id"], [p["@id"] for p in page.of_type("Person")])


    def test_newsletter_rss_and_signup(self):
        source = PUBLIC.parent / "content/newsletter"
        feed = ElementTree.parse(PUBLIC / "newsletter/rss.xml").getroot()
        self.assertEqual(feed.tag, "rss")
        self.assertEqual(feed.attrib.get("version"), "2.0")
        channel = feed.find("channel")
        self.assertIsNotNone(channel)
        items = channel.findall("item")
        files = sorted(source.glob("*/index.md"))
        self.assertCountEqual(
            [item.findtext("link") for item in items],
            [f"{SITE}/newsletter/{file.parent.name.lower()}/" for file in files],
        )
        dates = []
        for item in items:
            for field in ("title", "link", "guid", "pubDate", "description"):
                self.assertTrue((item.findtext(field) or "").strip(), field)
            dates.append(parsedate_to_datetime(item.findtext("pubDate")))
        self.assertEqual(dates, sorted(dates, reverse=True))
        pages = [PUBLIC / "index.html", PUBLIC / "newsletter/index.html"]
        pages += [PUBLIC / "newsletter" / file.parent.name.lower() / "index.html" for file in files]
        for path in pages:
            with self.subTest(path=str(path)):
                html = path.read_text(encoding="utf-8")
                head = html.split("</head>", 1)[0]
                self.assertIn(f'href="{SITE}/newsletter/rss.xml"', head)
                self.assertIn('type="application/rss+xml"', head)
                if path != PUBLIC / "newsletter/index.html":
                    self.assertIn('class="letter-signup letter-signup-end"', html)
                if path == PUBLIC / "index.html":
                    self.assertIn('class="letter-signup letter-signup-section"', html)

if __name__ == "__main__":
    unittest.main()
