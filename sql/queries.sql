SELECT a.name, COUNT(e.engagement_id) AS total_engagements
FROM authors a
JOIN posts p ON a.author_id = p.author_id
JOIN engagements e ON p.post_id = e.post_id
WHERE e.engaged_timestamp >= NOW() - INTERVAL '3 months'
GROUP BY a.name
ORDER BY total_engagements DESC
LIMIT 10;

 
SELECT DATE_TRUNC('day', e.engaged_timestamp) AS day, COUNT(*) AS engagements
FROM engagements e
GROUP BY 1
ORDER BY 1;
