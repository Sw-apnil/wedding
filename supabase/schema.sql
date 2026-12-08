-- Personalized Animated Hindu Wedding Invite (v1)
-- Run this in your Supabase SQL Editor.

create extension if not exists pgcrypto;

create table if not exists cards (
  id uuid primary key default gen_random_uuid(),
  host_token text unique not null,
  groom text not null,
  bride text not null,
  groom_family text not null,
  bride_family text not null,
  language text not null default 'hi' check (language in ('hi', 'en')),
  theme_id text not null default 'rajwada',
  events jsonb not null default '[]'::jsonb,
  paid boolean not null default false,
  razorpay_order_id text,
  razorpay_payment_id text,
  created_at timestamptz not null default now()
);

create table if not exists guests (
  id uuid primary key default gen_random_uuid(),
  card_id uuid not null references cards(id) on delete cascade,
  slug text unique not null,
  name text not null,
  phone text,
  opened_at timestamptz,
  rsvp text check (rsvp in ('yes', 'no')),
  head_count int check (head_count >= 1 and head_count <= 10)
);

create index if not exists idx_guests_card_id on guests(card_id);
create index if not exists idx_guests_slug on guests(slug);
create index if not exists idx_cards_host_token on cards(host_token);

-- Enable Row Level Security: only server routes with service_role key access these tables.
alter table cards enable row level security;
alter table guests enable row level security;
