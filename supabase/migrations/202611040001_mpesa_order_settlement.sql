-- Reserve before contacting Daraja. A lost HTTP response must not produce a second debit.
create unique index if not exists mpesa_one_open_attempt on public.mpesa_payments(order_id) where status='pending';

create or replace function public.reserve_mpesa(p_order uuid,p_user uuid,p_phone text,p_expected numeric)
returns uuid language plpgsql security invoker set search_path=public,pg_temp as $$
declare o public.orders%rowtype; attempt uuid := gen_random_uuid();
begin
 select * into o from orders where id=p_order and customer_user_id=p_user for update;
 if not found or o.status in ('cancelled','completed') or o.payment_status not in ('awaiting_payment','failed')
    or o.total_amount is null or o.total_amount<=0 or o.total_amount<>trunc(o.total_amount)
    or p_expected is distinct from o.total_amount then raise exception 'Order is not payable at this price'; end if;
 if exists(select 1 from mpesa_payments where order_id=o.id and status='paid') then raise exception 'Already collected'; end if;
 insert into mpesa_payments(id,order_id,checkout_request_id,amount,phone_number)
 values(attempt,o.id,'reserved-'||attempt,o.total_amount,p_phone);
 return attempt;
end $$;

create or replace function public.settle_mpesa(p_attempt uuid,p_checkout text,p_code integer,p_receipt text)
returns void language plpgsql security invoker set search_path=public,pg_temp as $$
declare a public.mpesa_payments%rowtype; o public.orders%rowtype; final_status text;
begin
 select * into a from mpesa_payments where id=p_attempt and checkout_request_id=p_checkout for update;
 if not found or a.status<>'pending' then return; end if;
 select * into strict o from orders where id=a.order_id for update;
 if p_code is null or p_code not in (0,1,1032,1037) then raise exception 'Unknown result'; end if;
 final_status := case when p_code=0 then 'paid' else 'failed' end;
 update mpesa_payments set status=final_status,result_code=p_code,mpesa_receipt_number=p_receipt,completed_at=now() where id=a.id;
 if o.total_amount=a.amount and o.payment_status in ('awaiting_payment','failed') and o.status not in ('cancelled','completed') then
   update orders set payment_status=final_status,payment_method='mpesa',updated_at=now() where id=o.id;
 end if;
end $$;
revoke all on function public.reserve_mpesa(uuid,uuid,text,numeric), public.settle_mpesa(uuid,text,integer,text) from public, anon, authenticated;
grant execute on function public.reserve_mpesa(uuid,uuid,text,numeric), public.settle_mpesa(uuid,text,integer,text) to service_role;

create or replace function public.require_payment_for_dispatch()
returns trigger language plpgsql set search_path=public,pg_temp as $$
begin
 if new.status='dispatched' and old.status is distinct from new.status and new.payment_status<>'paid' then
   raise exception 'Full payment must be confirmed before dispatch'; end if;
 return new;
end $$;
drop trigger if exists require_payment_for_dispatch on public.orders;
create trigger require_payment_for_dispatch before update of status on public.orders
for each row execute function public.require_payment_for_dispatch();
