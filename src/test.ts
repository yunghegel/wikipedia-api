import {WikipediaClient} from "./client";
import {getPageCategories, getStructuredContent} from "./api";
import {DEFAULT_CONFIG} from "./utils";

const userAgent = "WikipediaApiTest/1.0 (https://jamiecrown.dev, crownjames1@gmail.com)"

const client = new WikipediaClient({
    userAgent: userAgent,
    language: 'en'
})

const config = {
    ...DEFAULT_CONFIG,
    userAgent: userAgent,
    language: 'eb'
}

// getStructuredContent({ ...DEFAULT_CONFIG, userAgent: userAgent, language: 'en' } , "Albert Einstein").then((structuredContent) =>
// getPageCategories(config, 'Albert Einstein').then(categories => console.log(categories.map(c => JSON.stringify(c, null, 2) + '\n')))unnzfd bout
