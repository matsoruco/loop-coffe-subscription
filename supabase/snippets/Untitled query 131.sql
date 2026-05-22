SELECT * FROM platform_admins 
WHERE user_id = (SELECT id FROM auth.users WHERE lower(email) = 'admin@admin.com');