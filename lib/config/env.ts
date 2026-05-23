export const env = {
  OPENAI_API_KEY: process.env.OPENAI_API_KEY || '',
  SERPER_API_KEY: process.env.SERPER_API_KEY || '',
  BRAVE_SEARCH_API_KEY: process.env.BRAVE_SEARCH_API_KEY || '',
  /** Set to 'true' to switch ALL modules from Serper → own search engine */
  USE_OWN_SEARCH: process.env.USE_OWN_SEARCH || '',
}
