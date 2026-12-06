# How AI Search Finds Your Answer

![Passages scattered on an isometric map, grouped by topic](docs/hero.png)

Ask a "chat with your docs" product a question and an answer appears. Between the two sits a quiet chain of steps that decides what gets read at all. This explainer makes the chain visible.

Documents get cut into passages. Passages become points in meaning space. Similar points gather into neighborhoods. A question drops onto the map, and the five nearest passages get pulled for the AI to cite.

One isometric map carries the whole story, morphing through four stages as the page scrolls: chunk, embed, cluster, retrieve. Three example questions land on the map, draw links to the passages retrieved, and bring a cited answer along. Highlights stay linked across map, answer and sources.

![A question landing among its five nearest passages](docs/retrieve.png)

The knowledge base is made up. Orrery, a fictional product, owns 25 help articles split into 200 passages across five topics. Everything is static, with no AI calls at runtime. Positions come from shared vocabulary rather than a real embedding model, a small cheat worth knowing about.

Built with Next.js, TypeScript, Tailwind CSS, Framer Motion and umap-js for the offline 2D layout. Keyboard navigation, screen-reader descriptions, reduced-motion support and light and dark themes keep the page open to everyone.

Designed and built by [Marn](https://github.com/marnggo).

## License

MIT. See [LICENSE](LICENSE).
