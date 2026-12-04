import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

// Requests go to this app's own serverless functions (see /api), which add the
// RapidAPI key on the server. No API key is ever included in the browser bundle.
export const articleApi = createApi({
  reducerPath: "articleApi",
  baseQuery: fetchBaseQuery({ baseUrl: "/api/" }),
  endpoints: (builder) => ({
    getSummary: builder.query<{ summary: string }, { articleUrl: string; lang?: string }>({
      // encodeURIComponent() encodes special characters in the URL parameter.
      // Without it they can be misinterpreted by the server and cause errors.
      query: (params) =>
        `summarize?url=${encodeURIComponent(params.articleUrl)}&length=3&lang=${params.lang || "en"}`,
    }),
    summarizeText: builder.mutation<{ summary: string }, { text: string; lang?: string }>({
      query: (params) => ({
        url: "summarize-text",
        method: "POST",
        body: {
          text: params.text,
          lang: params.lang || "en",
        },
      }),
    }),
  }),
});

export const { useLazyGetSummaryQuery, useSummarizeTextMutation } = articleApi;
