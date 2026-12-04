import { sql } from "drizzle-orm";

/**
 * Builds the Neon Lakebase hybrid Reciprocal Rank Fusion (RRF) SQL query
 * combining `lakebase_vector` (`<=>`) and `lakebase_text` (`<@>`) in a single pass.
 * Used when DATABASE_URL is connected to Neon aws-eu-central-1 with Lakebase Search enabled.
 */
export function buildHybridCatalogRrfQuery(params: {
  queryText: string;
  queryEmbeddingLiteral: string;
  limit: number;
}) {
  const { queryText, queryEmbeddingLiteral, limit } = params;
  return sql`
    WITH vector_hits AS (
      SELECT id, ROW_NUMBER() OVER (ORDER BY embedding <=> ${queryEmbeddingLiteral}::vector) AS v_rank
      FROM products
      WHERE status = 'published'
      ORDER BY embedding <=> ${queryEmbeddingLiteral}::vector
      LIMIT 30
    ),
    bm25_hits AS (
      SELECT id, ROW_NUMBER() OVER (ORDER BY score ASC) AS b_rank
      FROM (
        SELECT id,
          search_tsv <@> to_bm25query(
            to_tsvector('simple', ${queryText}),
            'products_search_bm25'::regclass
          ) AS score
        FROM products
        WHERE status = 'published'
      ) scored
      WHERE score < 0
      ORDER BY score ASC
      LIMIT 30
    )
    SELECT p.id, p.slug, p.title_ar, p.title_en, p.front_price_piasters,
      COALESCE(1.0 / (60 + v.v_rank), 0) + COALESCE(1.0 / (60 + b.b_rank), 0) AS rrf_score
    FROM products p
    LEFT JOIN vector_hits v ON v.id = p.id
    LEFT JOIN bm25_hits b ON b.id = p.id
    WHERE v.id IS NOT NULL OR b.id IS NOT NULL
    ORDER BY rrf_score DESC
    LIMIT ${limit}
  `;
}
