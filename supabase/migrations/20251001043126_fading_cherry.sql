/*
  # Add created_by field to user_profiles table

  1. Changes
    - Add `created_by` column to `user_profiles` table to track who created each user
    - Add foreign key constraint to reference the creating admin
    - Add index for better query performance

  2. Security
    - No changes to RLS policies needed
    - Existing policies will handle access control
*/

-- Add created_by column to user_profiles table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'created_by'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN created_by uuid;
  END IF;
END $$;

-- Add foreign key constraint
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'user_profiles_created_by_fkey'
  ) THEN
    ALTER TABLE user_profiles 
    ADD CONSTRAINT user_profiles_created_by_fkey 
    FOREIGN KEY (created_by) REFERENCES user_profiles(id) ON DELETE SET NULL;
  END IF;
END $$;

-- Add index for better query performance
CREATE INDEX IF NOT EXISTS idx_user_profiles_created_by 
ON user_profiles(created_by) 
WHERE created_by IS NOT NULL;