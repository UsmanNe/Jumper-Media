import pool from "./db/index.js"; // your PostgreSQL connection
import { faker } from "@faker-js/faker";

async function seed() {
  try {
    console.log("Seeding database...");

    // ---- Authors ----
    const authorCount = 50;
    const authorIds = [];
    for (let i = 0; i < authorCount; i++) {
      const name = faker.person.fullName(); // corrected
      const joined = faker.date.past({ years: 5 }); // past 5 years
      const category = faker.helpers.arrayElement([
        "Tech",
        "Lifestyle",
        "Health",
        "Finance",
      ]);
      const res = await pool.query(
        "INSERT INTO authors(name, joined_date, author_category) VALUES($1, $2, $3) RETURNING author_id",
        [name, joined, category]
      );
      authorIds.push(res.rows[0].author_id);
    }

    // ---- Posts ----
    const postCount = 500;  
    const postIds = [];
    for (let i = 0; i < postCount; i++) {
      const author_id = faker.helpers.arrayElement(authorIds);
      const category = faker.helpers.arrayElement([
        "Tech",
        "Lifestyle",
        "Health",
        "Finance",
      ]);
      const publish_timestamp = faker.date.recent(180); 
      const title = faker.lorem.sentence();
      const content_length = faker.number.int({ min: 300, max: 2000 });
      const has_media = faker.datatype.boolean();

      const res = await pool.query(
        "INSERT INTO posts(author_id, category, publish_timestamp, title, content_length, has_media) VALUES($1,$2,$3,$4,$5,$6) RETURNING post_id",
        [
          author_id,
          category,
          publish_timestamp,
          title,
          content_length,
          has_media,
        ]
      );
      postIds.push(res.rows[0].post_id);
    }

    // ---- Engagements ----
    const engagementTypes = ["view", "like", "comment", "share"];
    for (let i = 0; i < 5000; i++) {
      // 5k engagements
      const post_id = faker.helpers.arrayElement(postIds);
      const type = faker.helpers.arrayElement(engagementTypes);
      const user_id = faker.number.int({ min: 1, max: 500 });
      const engaged_timestamp = faker.date.recent(180);

      await pool.query(
        "INSERT INTO engagements(post_id, type, user_id, engaged_timestamp) VALUES($1,$2,$3,$4)",
        [post_id, type, user_id, engaged_timestamp]
      );
    }

    console.log("Seeding completed!");
    process.exit(0);
  } catch (err) {
    console.error("Seeding failed:", err);
    process.exit(1);
  }
}

seed();
