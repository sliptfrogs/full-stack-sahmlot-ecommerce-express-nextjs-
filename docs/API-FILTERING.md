# API Filtering Contract

The `/v1/api/product/search` endpoint supports the following parameters for extensive filtering.

## Supported Parameters

| Parameter | Type | Example | Behavior |
| --- | --- | --- | --- |
| `q` | string | `shirt` | Keyword search in title and description |
| `category` | string | `men` | Exact storefront parent slug: `men` or `women` |
| `subcategory` | string | `shirts` | Exact child slug; requires and is validated against `category` |
| `badge` | string | `New` | Filters explicit badges (e.g. `New` = items created within 30 days or featured) |
| `min_price` | number | `20` | Minimum price (filters variants) |
| `max_price` | number | `100` | Maximum price (filters variants) |
| `size` / `sizes` | string | `M,L` | Filters products matching size |
| `color` / `colors` | string | `Black` | Filters products matching color |
| `brand_id` / `brands` | integer list | `1,2` | Filters brands inside the parent category |
| `collection_id` | integer | `1` | Filters a collection inside the parent category |
| `availability` | string | `in-stock` | Requires an active variant with positive stock |
| `rating` / `min_rating` | number | `4` | Minimum average rating from 0 to 5 |
| `sort_by` | string | `price_asc` | Sorts the result (`recommended`, `newest`, `popular`, `price_asc`, `price_desc`, `rating`) |
| `page` | number | `1` | Pagination page |
| `limit` | number | `20` | Pagination limit |

## Combined Filtering Examples

**New Arrivals + Men + Size M + Black**
`/v1/api/product/search?category=men&badge=New&size=M&color=Black`

**Women's Dresses, Price Low to High**
`/v1/api/product/search?category=women&subcategory=dresses&sort_by=price_asc`

Invalid parent/child combinations return HTTP 400 and never fall back to a
global child-slug match. Storefront facets use
`/v1/api/product/filter-options?category=men|women` and are computed only from
products inside that parent category. The persisted hierarchy is available at
`/v1/api/category/tree`.
