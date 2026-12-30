-- NOIRÉ schema and RLS are already applied to the linked project.
-- This file documents the live database structure; do not run it twice blindly.

create extension if not exists pgcrypto;
create schema if not exists private;

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name_ar text not null, name_en text,
  slug text not null unique,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.dishes (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  name_ar text not null, name_en text,
  description_ar text, description_en text,
  price numeric(10,2) not null check (price >= 0),
  image_url text,
  is_available boolean not null default true,
  is_featured boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null check (length(trim(customer_name)) between 2 and 120),
  phone text not null check (length(trim(phone)) between 7 and 24),
  reservation_date date not null, reservation_time time not null,
  guests integer not null check (guests between 1 and 30),
  occasion text, notes text,
  status text not null default 'pending' check (status in ('pending','confirmed','cancelled','completed')),
  created_at timestamptz not null default now()
);
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null check (length(trim(customer_name)) between 2 and 120),
  phone text not null check (length(trim(phone)) between 7 and 24),
  address text not null, notes text,
  subtotal numeric(10,2) not null check (subtotal >= 0),
  status text not null default 'pending' check (status in ('pending','accepted','preparing','ready','completed','cancelled')),
  created_at timestamptz not null default now()
);
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  dish_id uuid references public.dishes(id) on delete set null,
  dish_name_snapshot text not null,
  unit_price numeric(10,2) not null check (unit_price >= 0),
  quantity integer not null check (quantity between 1 and 50)
);
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Admin-only authorization helper. Kept outside exposed API schemas.
create or replace function private.is_noire_admin()
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admin_users au where au.user_id = (select auth.uid())); $$;

-- RLS is enabled on every public table. Policies were deployed through migrations.
alter table public.categories enable row level security;
alter table public.dishes enable row level security;
alter table public.reservations enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.admin_users enable row level security;

create index if not exists dishes_category_id_idx on public.dishes(category_id);
create index if not exists order_items_order_id_idx on public.order_items(order_id);
create index if not exists order_items_dish_id_idx on public.order_items(dish_id);
