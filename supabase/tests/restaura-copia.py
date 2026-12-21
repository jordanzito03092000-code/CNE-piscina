import json,sys
d=json.load(open(sys.argv[1]))
q=lambda v:'null' if v is None else "'"+str(v).replace("'","''")+"'"
out=["begin;"]
for u in d['auth_users']:
    # el trigger crea el perfil a partir del codi: per restaurar, inserim directament i desactivem el trigger
    out.append(f"insert into auth.users (id,email,raw_user_meta_data,created_at) values ({q(u['id'])},{q(u['email'])},{q(json.dumps(u['meta']))}::jsonb,{q(u['created_at'])});")
for i in d['invites']:
    out.append(f"insert into public.invites (code,role,name,swimmer_id,created_at,used_by,used_at) values ({q(i['code'])},{q(i['role'])},{q(i['name'])},{q(i['swimmer_id'])},{q(i['created_at'])},{q(i['used_by'])},{q(i['used_at'])});")
for p in d['profiles']:
    out.append(f"insert into public.profiles (id,role,name,swimmer_id,consent_by,consent_at,created_at) values ({q(p['id'])},{q(p['role'])},{q(p['name'])},{q(p['swimmer_id'])},{q(p['consent_by'])},{q(p['consent_at'])},{q(p['created_at'])});")
for k,n,y in d['coach_sync']:
    out.append(f"insert into public.coach_sync (swimmer_key,name,year) values ({q(k)},{q(n)},{q(y)});")
out.append("commit;")
print("\n".join(out))
