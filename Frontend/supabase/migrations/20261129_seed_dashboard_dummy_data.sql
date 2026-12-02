-- Seed development dashboard values only when the database has no recent records.
-- Safe to remove before production deployment.
do $$
declare
  demo_sapi_id bigint;
begin
  select id into demo_sapi_id
  from public.sapi
  where coalesce(is_deleted, false) = false
  order by id
  limit 1;

  if demo_sapi_id is null then
    raise notice 'Dashboard seed skipped: no active sapi row exists';
    return;
  end if;

  if not exists (
    select 1 from public.histori_produksi_susu
    where tanggal >= current_date - interval '6 days'
  ) then
    insert into public.histori_produksi_susu
      (sapi_id, tanggal, sesi, jumlah_liter, suhu_susu, ph_susu, kualitas_grade, catatan)
    values
      (demo_sapi_id, current_date - 6, 'Harian', 102.4, 38.2, 6.6, 'A', 'Data dummy dashboard'),
      (demo_sapi_id, current_date - 5, 'Harian', 106.8, 38.2, 6.6, 'A', 'Data dummy dashboard'),
      (demo_sapi_id, current_date - 4, 'Harian', 104.2, 38.3, 6.6, 'A', 'Data dummy dashboard'),
      (demo_sapi_id, current_date - 3, 'Harian', 109.6, 38.2, 6.6, 'A', 'Data dummy dashboard'),
      (demo_sapi_id, current_date - 2, 'Harian', 107.1, 38.4, 6.6, 'A', 'Data dummy dashboard'),
      (demo_sapi_id, current_date - 1, 'Harian', 111.3, 38.3, 6.6, 'A', 'Data dummy dashboard'),
      (demo_sapi_id, current_date, 'Harian', 108.5, 38.3, 6.6, 'A', 'Data dummy dashboard');
  end if;

  if not exists (
    select 1 from public.pemasukan
    where tanggal = current_date and coalesce(is_deleted, false) = false
  ) then
    insert into public.pemasukan
      (sapi_id, tanggal, jumlah, volume_liter, kategori, keterangan, is_deleted)
    values
      (demo_sapi_id, current_date, 1519000, 108.5, 'Susu Segar (Koperasi)', 'Penjualan susu hari ini - data dummy dashboard', false);
  end if;
end $$;
