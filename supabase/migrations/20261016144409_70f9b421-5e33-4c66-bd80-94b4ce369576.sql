INSERT INTO public.user_roles (user_id, role)
VALUES ('14dbafd4-88c6-4eed-91ea-d4fe168f1da4', 'admin')
ON CONFLICT (user_id, role) DO NOTHING;