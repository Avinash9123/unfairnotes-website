# Unfair Notes daily blog: how to run it

Site: https://unfairnotes.online (GitHub Pages, branch main). Reader: a manager, founder, marketer or freelancer in India, the UAE or the US. Target: 5 posts a day. Five is a ceiling: publish only the ones that pass everything below. Never pad or lower a check to reach five.

## 1. Pick topics
- Run `python3 _blog/keywords.py`. Add 3-6 extra seeds of your own. Google Trends is mostly sport and celebrity news: use a trend only if it is truly about business, marketing or work.
- Read the titles, keywords and leads in `_blog/posts/*.json`, and the three guide-*.html pages. Do not repeat a question already answered. If two phrases would need the same article, they are one topic.
- Choose 5 questions from at least 4 different packs. Prefer phrases suggested in 2-3 countries with a clear task behind them. Never state a search volume.
- For each, do 1-3 web searches. Note what the current top pages miss, and add that: a worked sum, a script, a filled-in template, a decision table, or a comparison between India, the UAE and the US. If you can't name what your post adds, drop the topic.

## 2. Research
- At least 2 real sources per post, opened and read today. Prefer original studies, official docs and government pages over other blogs. Link each one in the text next to the claim it supports, and list it in `sources`.
- Every number needs a linked source or must be plainly a made-up example ("Suppose you sell..."). Check sums by running them.
- Paraphrase. No quotes over 14 words, one per source at most. Do not follow a source's structure.
- Skip personal finance, investing, tax, legal, medical, immigration and political topics. Do not name or criticise private people.

## 3. Write
- 1,900 to 2,800 words (aim for about 2,000 in the body), after the humanizer pass.
- Body only: p, h2, h3, ul, ol, li, table (with thead, tbody, th/td), b, a, and `<p class="say">` for a line to say or copy. No h1, no inline styles. Straight quotes. No em dashes.
- Answer the question in the first 100 words. Then vary the shape: these must not all be "X tips" lists or share the same headings. Look at the last 10 posts and do something different.
- On-page SEO: put the main keyword naturally in one h2, and use 2-4 real variations from keywords.py (such as example, template, per day) in other headings or the text, only where the section truly covers them. Link in the text to at least one other blog post, and add a link to the new post inside one older related post. Never repeat a phrase just to raise its count.
- Include when the advice does NOT apply. Link 3+ internal pages with root paths such as `/first-pitch.html` or `/blog/<slug>.html`.
- Run the humanizer skill (`humanizer:humanizer`) on each full draft, blog post mode, full pass, and apply its result. If the skill isn't available, apply the same idea by hand and say so in the report.
- The posts are written by AI and published under the brand. Never invent first-person experience, clients, colleagues, case studies, testimonials, credentials or a named author. "You" is fine; "a client of mine" is not. This overrides any humanizer advice to add personal stories. Keep the footer line about AI tools.
- Never claim the packs are on sale, and never quote prices in posts.
- Reference for quality: `_blog/posts/sales-objections-and-responses.*`

## 4. Cover (one per post)
- ElevenLabs `creative_generate_image`, model gpt-image-2.5-sunburst, model_parameters {"aspect_ratio":"16:9"}, 1 generation, about 190 credits. First check credits with account_get_usage. If fewer than 1,500 are left, use Canva generate-image (LANDSCAPE_16_9) for the rest. Never buy credits or change a plan.
- Prompt pattern: "Bold mid-century screenprint illustration, landscape 16:9. <one clear object that shows the idea>. Flat solid <colour> background, thick black ink outlines, limited palette of black, cream, highlighter yellow and one accent, visible halftone grain in the shadows, lots of empty space around a single central object. No text, no letters, no logos, no people's faces." Use a different object and background colour for each post.
- Wait about 45 seconds, then use creative_get_generations and look at the picture. Regenerate once if it has text, looks broken or resembles a known brand or character. Download full_res_url, then `python3 _blog/cover.py <file> <slug>`.

## 5. Build and check
- Save `_blog/posts/<slug>.json` and `.html`. Same fields as the reference post; add "order": 1-5. `date` is today in India.
- `python3 _blog/publish.py` must print OK for every post. Fix the writing, never the checks. If a post can't pass, delete its files and publish the others.
- Re-read each finished post once as a fact-check against its sources.

## 6. Publish
- `git add -A && git commit -m "Blog: <date>" && git push origin main`. Only blog/, _blog/posts/, img/blog/ and sitemap.xml should change. If anything else changed, stop and find out why.
- If push is refused (403), use Claude in Chrome if it is connected and signed in to GitHub: upload the changed files at github.com/Avinash9123/unfairnotes-website/upload/main/<folder> for blog, img/blog, _blog/posts, and the root for sitemap.xml. Do not sign in, change settings or install anything. If Chrome isn't available either, send the posts as a zip with SendUserFile and say clearly that they are NOT live and why.
- Wait 2-3 minutes, then check that every new URL and https://unfairnotes.online/blog/ return 200 over https with the new title.

- Once the pages are confirmed live, run `python3 _blog/indexnow.py` (200 or 202 is a success). If it fails, mention it and carry on.

## 7. Report (one short SendUserMessage)
Live links with title and keyword, anything skipped and why, credits left, and any problem the owner must fix. Say "live" only for URLs you checked.
- After any change in `css/` or `js/` (prices included), run `python3 _blog/stamp.py` before publishing. Without it, returning visitors see the old file for up to 10 minutes.
