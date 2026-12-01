/**
 * Implement Gatsby's Browser APIs in this file.
 *
 * See: https://www.gatsbyjs.com/docs/browser-apis/
 */

// You can delete this file if you're not using it
import './src/styles/global.css';

// Routes stay readable in server-rendered HTML. This class lets their existing
// client-side fades start only after JavaScript has loaded.
export const onClientEntry = () => {
  document.documentElement.classList.add("js")
}
