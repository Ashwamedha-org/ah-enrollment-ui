import { baseApi } from '../../services/baseApi';
import type { PriceQuoteRequest, PricedQuoteResponse, QuoteResponse } from '../../types/api';

/**
 * Quote endpoints + cache tags:
 *   listQuotes   provides  Quote:LIST
 *   getQuote     provides  Quote:<id>
 *   createQuote  invalidates Quote:LIST  -> the list refetches automatically after a save.
 */
export const quotesApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    /** Price preview. A POST, but modelled as a query so it is cached per selection. */
    priceQuote: build.query<PricedQuoteResponse, PriceQuoteRequest>({
      query: (body) => ({ url: '/quotes/price', method: 'POST', body }),
      keepUnusedDataFor: 60,
    }),
    createQuote: build.mutation<QuoteResponse, PriceQuoteRequest>({
      query: (body) => ({ url: '/quotes', method: 'POST', body }),
      invalidatesTags: [{ type: 'Quote', id: 'LIST' }],
    }),
    listQuotes: build.query<QuoteResponse[], void>({
      query: () => '/quotes',
      providesTags: (result) => [
        { type: 'Quote', id: 'LIST' },
        ...(result ?? []).map((q) => ({ type: 'Quote' as const, id: q.quoteId })),
      ],
    }),
    getQuote: build.query<QuoteResponse, string>({
      query: (quoteId) => `/quotes/${encodeURIComponent(quoteId)}`,
      providesTags: (_result, _error, quoteId) => [{ type: 'Quote', id: quoteId }],
    }),
  }),
});

export const { usePriceQuoteQuery, useCreateQuoteMutation, useListQuotesQuery, useGetQuoteQuery } = quotesApi;
