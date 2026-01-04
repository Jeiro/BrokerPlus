
create table public.profiles (
  id uuid references auth.users not null primary key,
  email text,
  full_name text,
  role text default 'user',
  balance_btc numeric default 0,
  balance_usdt numeric default 0,
  balance_eth numeric default 0,
  balance_usd numeric default 0,
  kyc_status text default 'pending',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.profiles enable row level security;

-- Policies for profiles
create policy "Public profiles are viewable by everyone." on public.profiles for select using ( true );
create policy "Users can insert their own profile." on public.profiles for insert with check ( auth.uid() = id );
create policy "Users can update own profile." on public.profiles for update using ( auth.uid() = id );

-- Deposits
create table public.deposits (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id),
  amount numeric not null,
  currency text not null,
  tx_hash text,
  proof_image text,
  status text default 'pending', -- pending, approved, rejected
  admin_note text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  approved_at timestamp with time zone
);

alter table public.deposits enable row level security;

create policy "Users can view own deposits" on public.deposits for select using ( auth.uid() = user_id );
create policy "Users can create deposits" on public.deposits for insert with check ( auth.uid() = user_id );
create policy "Admins can view all deposits" on public.deposits for select using ( 
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);
create policy "Admins can update deposits" on public.deposits for update using ( 
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- Withdrawals
create table public.withdrawals (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id),
  amount numeric not null,
  currency text not null,
  wallet_address text not null,
  status text default 'pending',
  admin_note text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  processed_at timestamp with time zone
);

alter table public.withdrawals enable row level security;

create policy "Users can view own withdrawals" on public.withdrawals for select using ( auth.uid() = user_id );
create policy "Users can create withdrawals" on public.withdrawals for insert with check ( auth.uid() = user_id );
create policy "Admins can view all withdrawals" on public.withdrawals for select using ( 
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);
create policy "Admins can update withdrawals" on public.withdrawals for update using ( 
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);


-- Trades
create table public.trades (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id),
  type text not null, -- buy, sell
  pair text not null, -- BTC/USDT
  amount numeric not null,
  price numeric not null,
  total numeric not null,
  status text default 'pending',
  admin_note text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  executed_at timestamp with time zone
);

alter table public.trades enable row level security;

create policy "Users can view own trades" on public.trades for select using ( auth.uid() = user_id );
create policy "Users can create trades" on public.trades for insert with check ( auth.uid() = user_id );
create policy "Admins can view all trades" on public.trades for select using ( 
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);
create policy "Admins can update trades" on public.trades for update using ( 
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- KYC Requests
create table public.kyc_requests (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id),
  type text,
  document_number text,
  front_image text,
  back_image text,
  status text default 'pending',
  admin_note text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone
);

alter table public.kyc_requests enable row level security;

create policy "Users can view own kyc" on public.kyc_requests for select using ( auth.uid() = user_id );
create policy "Users can create kyc" on public.kyc_requests for insert with check ( auth.uid() = user_id );
create policy "Admins can view all kyc" on public.kyc_requests for select using ( 
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);
create policy "Admins can update kyc" on public.kyc_requests for update using ( 
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- Functions to handle new user signup automatically
create or replace function public.handle_new_user() 
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name', 'user');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
