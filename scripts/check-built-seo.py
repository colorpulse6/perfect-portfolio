"""Check the SEO markup a crawler receives after a Gatsby production build."""

import json
import unittest
from html.parser import HTMLParser
from pathlib import Path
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
        self.feed(path.read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attrs):
        if tag == "head":
            self.in_head = True
        if not self.in_head:
            return
        attrs = dict(attrs)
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

    def test_not_found(self):
        for file in ("404.html", "404/index.html"):
            with self.subTest(file=file):
                page = PublicationHTML(PUBLIC / file)
                self.assert_canonical(page, SITE + "/")
                self.assertIn("noindex", page.meta["robots"].lower().split(","))

    def test_collection_pages(self):
        for section, title in (("writing", "Writing"), ("newsletter", "Newsletter")):
            with self.subTest(section=section):
                page = PublicationHTML(PUBLIC / section / "index.html")
                url = f"{SITE}/{section}/"
                self.assert_canonical(page, url)
                self.assertEqual(page.title, f"{title} | Nichalas Barnes")
                collection, = page.of_type("CollectionPage")
                self.assertEqual(collection["url"], url)
                self.assertTrue(collection["mainEntity"]["itemListElement"])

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
                self.assert_canonical(page, SITE + path)
                expected.add(SITE + path)
        self.assertIn(SITE + "/writing/", expected)
        self.assertIn(SITE + "/newsletter/", expected)
        self.assertCountEqual(listed, expected)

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
                self.assertEqual(post["description"], page.meta["description"])
                self.assertRegex(post["datePublished"], r"^\d{4}-\d{2}-\d{2}")
                self.assertIn(post["author"]["@id"], [p["@id"] for p in page.of_type("Person")])


if __name__ == "__main__":
    unittest.main()
