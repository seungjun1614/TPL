# Temporal Perspective Learning · ICLR 2027

**Off-policy RL Framework for Learning from Diverse Temporal Perspectives**

Seungjun Oh<sup>1</sup>, Jongchan Park<sup>1</sup>, Yusung Kim<sup>1,2*</sup>

<sup>1</sup> Department of Artificial Intelligence, Sungkyunkwan University  
<sup>2</sup> PLAIF  
\* Corresponding author

[Paper](https://openreview.net/pdf?id=j1kInfIGjy) · [OpenReview](https://openreview.net/forum?id=j1kInfIGjy)

## Preview

Extract the archive and open `index.html` in a browser. The page uses local images and fonts. It requires no build step or server.

## Publish on GitHub Pages

1. Put the extracted contents in the root of your repository on the `main` branch. Keep `index.html`, `style.css`, `project.js`, and the `assets` folder together.
2. Open **Settings → Pages** in the repository.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Choose **main** and **/(root)**, then select **Save**.
5. Open the published URL shown in the Pages settings. Check the links, figure, chart controls and BibTeX copy button.

If the repository already hosts a site, use a separate repository or a subdirectory to preserve the existing homepage. See [GitHub’s publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Edit the project

| File | Contents |
| --- | --- |
| `index.html` | Title, authors, affiliations, corresponding author, abstract, links and citation |
| `style.css` | Layout, colors, typography and responsive styles |
| `project.js` | Navigation, reward weights, benchmark switching and BibTeX copying |
| `assets/perspectives.svg` | Desktop adaptation of the driving example in Figure 1 |
| `assets/perspectives-mobile.svg` | Vertical version of the same illustration for screens up to 720 pixels wide |

## Sources

- The four driving scenes in both diagrams come from Figure 1. The prism and curves illustrate how the time of a reward changes its weight. Driving is a conceptual example.
- The interactive plot uses equations (5)–(9) with four fixed example discounts. The paper adapts its discount grid during training.
- The SAC comparison uses critic width 512 in Figure 9. The Simba and TD-MPC2 comparisons use Figure 7. Each task has equal weight within its benchmark suite.
- Table 1 reports the HBench-Periodic ablations and their 95% confidence intervals. The three tasks belong to the larger HumanoidBench suite.
- The baseline chart and benchmark images come from Figures 3 and 10.
- The bundled Inter fonts use the SIL Open Font License in `assets/OFL.txt`.
