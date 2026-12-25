alter table public.products add column colors text[] not null default array['Original'], add column description text not null default '';
update public.products p set colors=v.colors, description=v.description from (values
(1,array['Ivory','Blush','Mist'],'ကျစ်ဆံမြီးပုံစံ အကွက်ဖော်ထားတဲ့ လည်ပင်း V ပုံ အနွေးထည်ပါ။ ရှေ့ကြယ်သီးတွေကို ဖွင့်ပြီး တီရှပ်ပေါ်က ထပ်ဝတ်နိုင်ပါတယ်။'),
(2,array['Denim','Slate','Sage'],'ခါးမြင့်ပြီး ခြေထောက်တစ်လျှောက် ပွပွလေးကျတဲ့ ဂျင်းဘောင်းဘီပါ။ အင်္ကျီတိုနဲ့ တွဲဝတ်လို့ လိုက်ဖက်ပါတယ်။'),
(3,array['Butter','Blush','Mist'],'ကြိုးပခုံးနဲ့ ရင်ဘတ်မှာ အတွန့်လေးတွေပါတဲ့ ဂါဝန်ပါ။ ခါးအောက်ကနေ ဖြန့်ကျတဲ့ စကတ်ပုံစံလေး ဖြစ်ပါတယ်။'),
(4,array['Sage','Sky','Rose'],'ရင်ဘတ်အိတ်တစ်လုံးနဲ့ ပခုံးကျ လက်ရှည်ရှပ်ပါ။ လက်ခေါက်ပြီး ဂျင်းဘောင်းဘီနဲ့ တွဲဝတ်လို့ရပါတယ်။'),
(5,array['Oat','Sage','Slate'],'ရှေ့ဘက်မှာ အတွန့်ချိုးထားပြီး အောက်ခြေကျယ်တဲ့ ဘောင်းဘီရှည်ပါ။ ရုံးတက်ချိန် ရှပ်အင်္ကျီနဲ့ တွဲဝတ်လို့ သင့်တော်ပါတယ်။'),
(6,array['Rose','Sky','Sage'],'လည်ပင်းမှာ ဖဲပြားချည်လို့ရပြီး လက်ဖောင်းလေးတွေနဲ့ ချုပ်ထားတဲ့ ဘလောက်စ်ပါ။'),
(7,array['Indigo','Forest','Plum'],'ခါးတိုပုံစံ ဂျင်းဂျာကင်ပါ။ ရင်ဘတ်အိတ်နှစ်လုံးနဲ့ အနားချုပ်ရိုးတွေက ထင်ရှားပါတယ်။'),
(8,array['White','Mist','Blush'],'အဆင့်ဆင့် အတွန့်ယူထားတဲ့ စကတ်ရှည်ပါ။ ခါးမှာ မျှော့ကြိုးပါပြီး အောက်ဘက်ကို ဖြန့်ကျပါတယ်။'),
(9,array['Black','Plum','Forest'],'လည်ဝိုင်း လက်ပြတ်ဂါဝန်ရှည်ပါ။ ခါးမှာ အနည်းငယ်သိမ်းထားပြီး အောက်ပိုင်းက ဖြန့်ကျပါတယ်။'),
(10,array['Ivory','Mist','Blush'],'ကျစ်ဆံမြီးအကွက်နဲ့ လည်ဝိုင်းဆွယ်တာပါ။ လက်ကောက်ဝတ်နဲ့ ခါးအနားမှာ အရစ်လေးတွေ ပါပါတယ်။'),
(11,array['Khaki','Slate','Sage'],'ရှေ့ဘက်အတွန့်နဲ့ ခါးပတ်ကွင်းပါတဲ့ ဘောင်းဘီတိုပါ။ ပေါ့ပေါ့ပါးပါး တီရှပ်နဲ့ တွဲဝတ်လို့ရပါတယ်။'),
(12,array['Sky','Rose','Sage'],'ဒေါင်လိုက်အစင်းသေးလေးတွေနဲ့ လက်ရှည်ရှပ်ပါ။ အောက်နားဝိုင်းပြီး ရင်ဘတ်အိတ်တစ်လုံး ပါပါတယ်။'),
(13,array['Camel','Slate','Sage'],'ကော်လာကျယ်ပြီး ကြယ်သီးနှစ်တန်းပါတဲ့ ကုတ်အင်္ကျီရှည်ပါ။ ခါးကြိုးကို ကိုယ်နဲ့အံဝင်အောင် ချည်နိုင်ပါတယ်။'),
(14,array['Mocha','Forest','Plum'],'တစ်ထပ်ချင်း အတွန့်ချိုးထားတဲ့ စကတ်ရှည်ပါ။ ခါးပတ်ပြားနဲ့ အောက်ခြေကားတဲ့ ပုံစံဖြစ်ပါတယ်။'),
(15,array['White','Blush','Mist'],'လည်ဝိုင်းနဲ့ လက်တို ရိုးရိုးတီရှပ်ပါ။ တစ်ထည်တည်းဖြစ်ဖြစ် ရှပ်အင်္ကျီအောက်မှာဖြစ်ဖြစ် ဝတ်နိုင်ပါတယ်။'),
(16,array['Lilac','Rose','Sky'],'ပန်းပွင့်သေးသေးလေးတွေပါတဲ့ လက်ဖောင်းဂါဝန်တိုပါ။ ရင်ဘတ်မှာ ကြိုးချည်လေးနဲ့ အတွန့်ဖော်ထားပါတယ်။'),
(17,array['Navy','Forest','Plum'],'ကော်လာနဲ့ လက်အနားမှာ အစင်းသေးလေးတွေပါတဲ့ ပိုလိုအင်္ကျီပါ။ လည်ပင်းမှာ ကြယ်သီးနှစ်လုံး ပါပါတယ်။'),
(18,array['Sky','Rose','Sage'],'ကော်လာထိပ်မှာ ကြယ်သီးတပ်ထားတဲ့ Oxford လက်ရှည်ရှပ်ပါ။ ရင်ဘတ်အိတ်တစ်လုံးနဲ့ အောက်နားဝိုင်းပုံစံပါ။'),
(19,array['Sand','Sage','Sky'],'ပခုံးအနည်းငယ်ကျပြီး ကိုယ်ထည်ပွတဲ့ လည်ဝိုင်းတီရှပ်ပါ။ ဂျင်းနဲ့ဖြစ်ဖြစ် ဘောင်းဘီတိုနဲ့ဖြစ်ဖြစ် တွဲဝတ်နိုင်ပါတယ်။'),
(20,array['Olive','Navy','Mocha'],'အဖုံးပါတဲ့ ရင်ဘတ်အိတ်နှစ်လုံးနဲ့ လက်ရှည်ရှပ်အထပ်ပါ။ တီရှပ်ပေါ်မှာ ကြယ်သီးဖွင့်ပြီး ထပ်ဝတ်လို့ရပါတယ်။'),
(21,array['Cream','Mist','Blush'],'ဒေါင်လိုက်အစင်းနဲ့ ကော်လာအပွင့် လက်တိုရှပ်ပါ။ အောက်နားဖြောင့်ပြီး အပြင်ထုတ်ဝတ်လို့ လိုက်ဖက်ပါတယ်။'),
(22,array['Charcoal','Forest','Plum'],'လည်ဝိုင်း လက်ရှည်ဆွယ်တာပါ။ လက်ဖျားနဲ့ ခါးအနားကို အရစ်လေးတွေနဲ့ စုထားပါတယ်။')
) as v(id,colors,description) where p.id=v.id;

create or replace function public.place_order(buyer text,contact text,delivery text,cart jsonb) returns uuid
language plpgsql security definer set search_path='' as $$
declare receipt uuid; lines jsonb; amount bigint;
begin
if length(trim(buyer)) not between 1 and 80 or contact !~ '^[+]?[0-9]{7,15}$' or length(trim(delivery)) not between 5 and 300 or jsonb_array_length(cart) not between 1 and 40 then raise exception 'Invalid order'; end if;
select jsonb_agg(jsonb_build_object('product',p.name,'color',coalesce(c.color,p.colors[1]),'size',c.size,'qty',c.qty,'price',p.price)),sum(p.price::bigint*c.qty)
into lines,amount from jsonb_to_recordset(cart) c(id int,size text,qty int,price int,color text) join public.products p using(id)
where coalesce(c.color,p.colors[1])=any(p.colors) and c.price=p.price and c.size in ('XS','S','M','L','XL') and c.qty between 1 and 20;
if lines is null or jsonb_array_length(lines)<>jsonb_array_length(cart) then raise exception 'Invalid cart'; end if;
insert into public.orders(customer,phone,address,items,total) values(trim(buyer),contact,trim(delivery),lines,amount) returning id into receipt;
return receipt;
end $$;
revoke all on function public.place_order(text,text,text,jsonb) from public;
grant execute on function public.place_order(text,text,text,jsonb) to anon,authenticated;
