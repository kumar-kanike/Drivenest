-- Keeps vehicles.rating and vehicles.total_reviews in sync with the reviews table.
-- Each statement is separated by the line "-- split" (run by backend/scripts/setup-db.js).

DROP TRIGGER IF EXISTS after_review_insert;
-- split
CREATE TRIGGER after_review_insert
AFTER INSERT ON reviews
FOR EACH ROW
BEGIN
    UPDATE vehicles
    SET
        total_reviews = (SELECT COUNT(*) FROM reviews WHERE vehicle_id = NEW.vehicle_id),
        rating = (SELECT ROUND(AVG(rating), 2) FROM reviews WHERE vehicle_id = NEW.vehicle_id)
    WHERE id = NEW.vehicle_id;
END
-- split
DROP TRIGGER IF EXISTS after_review_delete;
-- split
CREATE TRIGGER after_review_delete
AFTER DELETE ON reviews
FOR EACH ROW
BEGIN
    UPDATE vehicles
    SET
        total_reviews = (SELECT COUNT(*) FROM reviews WHERE vehicle_id = OLD.vehicle_id),
        rating = COALESCE((SELECT ROUND(AVG(rating), 2) FROM reviews WHERE vehicle_id = OLD.vehicle_id), 0.00)
    WHERE id = OLD.vehicle_id;
END
