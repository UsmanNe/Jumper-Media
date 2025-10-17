# Jumper Media — Data Analytics Assignment

This project is a **Node.js + PostgreSQL analytics solution** for Jumper Media.  
It demonstrates database design, data ingestion, analytics queries, and chart visualizations for engagements over posts and authors.

---

## 1. Project Overview

This assignment simulates a content platform with authors, posts, and user engagement (views, likes, comments, shares).

The solution includes:

- **PostgreSQL database** with optimized schema (indexes, optional partitions for large datasets).
- **Seed scripts** to generate thousands of sample rows for authors, posts, engagements, metadata, and users.
- **Analytics queries** to:
  - Identify top authors and categories by engagement.
  - Track daily engagement trends.
  - Spot high-volume but low-engagement posts.
- **Visualizations**:
  - Engagement heatmap by day-of-week and hour-of-day.
  - Scatter plot: post volume vs engagement per post.
- **API endpoints** for analytics and chart generation.

---

## 2. Schema Overview

### Tables

1. **authors**  
   `author_id` (PK), `name`, `joined_date`, `author_category`

2. **posts**  
   `post_id` (PK), `author_id` (FK), `category`, `publish_timestamp`, `title`, `content_length`, `has_media`

3. **engagements**  
   `engagement_id` (PK), `post_id` (FK), `type` (`view`, `like`, `comment`, `share`), `user_id`, `engaged_timestamp`

4. **post_metadata**  
   `post_id` (PK, FK), `tags`, `is_promoted`, `language`

5. **users**  
   `user_id` (PK), `signup_date`, `country`, `user_segment`

**Indexes & Partitions (Optional for Large Data)**:

- Indexes on `engaged_timestamp`, `author_id`, `post_id` for fast analytics queries.
- Engagement table can be **range-partitioned by date** for high-volume data.

---

## 3. Installation

### Requirements

- Node.js v20+
- PostgreSQL v14+
- npm (Node package manager)

### Clone the repository

```bash
git clone <repo-url>
cd jumper-media-analytics
```
