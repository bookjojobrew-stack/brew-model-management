DELETE FROM auth.identities WHERE user_id IN (SELECT id FROM auth.users WHERE email = 'brewmodelmanagement@gmail.com');
DELETE FROM auth.users WHERE email = 'brewmodelmanagement@gmail.com';
DELETE FROM auth.identities WHERE user_id IN (SELECT id FROM auth.users WHERE email = 'tmptest.signup@gmail.com');
DELETE FROM auth.users WHERE email = 'tmptest.signup@gmail.com';