/*
  # Backfill created_by field for existing users

  1. Updates
    - Set created_by to the first admin user for existing users who don't have this field set
    - Only affects users created before this migration
    - Preserves existing created_by values

  2. Logic
    - Find the oldest admin user (likely the original admin)
    - Set them as the creator for users with NULL created_by
    - Skip users who already have created_by set
*/

-- Update existing users without created_by to be created by the first admin
UPDATE user_profiles 
SET created_by = (
  SELECT id 
  FROM user_profiles 
  WHERE role = 'admin' 
  ORDER BY created_at ASC 
  LIMIT 1
)
WHERE created_by IS NULL 
  AND role = 'user'
  AND EXISTS (
    SELECT 1 
    FROM user_profiles 
    WHERE role = 'admin'
  );