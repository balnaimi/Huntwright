-- Hunter Journal | optional REFramework export of the currently loaded hunter.
-- No game writes, no network, no identifiers, no file or memory scanning.
local status = 'Load your hunter, then export at camp.'
local section = 'profile'
local unpack = table.unpack or unpack
local function read(o, key)
    local ok,v=pcall(function() return o[key] end)
    if not ok or v==nil then v=o:get_field(key) end
    assert(v~=nil,key);return v
end
local function size(a)
    for _,k in ipairs({'get_Count','get_Length','get_size'}) do
        local ok,n=pcall(function() return a[k](a) end)
        if ok and type(n)=='number' and n>=0 and n<=50000 then return n end
    end
    local n=#a;assert(n<=50000);return n
end
local function at(a,i)
    local ok,v=pcall(function() return a:get_element(i) end)
    if not ok or v==nil then ok,v=pcall(function() return a:get_Item(i) end) end
    if not ok or v==nil then v=a[i] end
    assert(v~=nil);return v
end
local function num(n)
    if n==true then return 1 elseif n==false then return 0 end
    local v=tonumber(n);assert(v and v==math.floor(v));return v
end
local function each(a,f) for i=0,size(a)-1 do f(at(a,i),i) end end
local function arr(a)
    local r={};each(a,function(v) r[#r+1]=num(v) end);return r
end
local function capture(s)
    local rows={};local counts={};local total=0
    local function put(tag,...)
        local r={}
        for k=1,select('#',...) do
            local v=select(k,...)
            if type(v)=='table' then for _,x in ipairs(v) do r[#r+1]=num(x) end else r[#r+1]=num(v) end
        end
        rows[tag]=rows[tag] or {};table.insert(rows[tag],r);counts[tag]=#rows[tag];total=total+1
    end
    local e=read(s,'_Equip');local it=read(s,'_Item');local box=e._EquipBox
    assert(size(box)>0 and size(it._BoxItem)>0 and num(s.Active)==1)
    put('START',s.Active,s.PlayTime,s._Story.ProgressId,size(box),size(e._AccessoryBox),size(it._BoxItem))
    put('NOW',arr(e._EquipIndex.Index))
    section='equipment'
    each(box,function(v,i)
        local k=num(v.Category_Gender)
        if k>=0 and k<128 then
            put('EQ',i,k,v.FreeVal0,v.FreeVal1,v.FreeVal2,v.FreeVal3,v.FreeVal4,v.FreeVal5,v.GrindingNum,arr(v.EquipmentAccessoryIdArray),arr(v.BowgunCustomizeId))
        end
    end)
    section='jewels'
    each(e._AccessoryBox,function(v,i) if num(v.Num)>0 then put('GEM',i,v.ID,v.Num) end end)
    for _,k in ipairs({'_BoxItem','_PouchItem','_PouchShell'}) do
        section=k;each(read(it,k),function(v,i) if num(v.Num)>0 then put(k:sub(2):upper(),v.ItemIdFixed,v.Num) end end)
    end
    section='Artian parts'
    each(e._ArtianPartsBox,function(v) if num(v.Num)>0 then put('ART',v.Type_FixedId,v.Performance_FixedId,v.Rare_FixedId,v.Bonus_FixedId,v.Num) end end)
    section='loadouts'
    each(e._EquipMySet,function(v,i) if num(v._MysetParam.IsEmpty)==0 then
        put('SET',i,arr(v._MysetParam._EquipIndex.Index))
        each(v._MysetEquipWork,function(w,j) if j<8 then put('SETDEC',i,j,arr(w.EquipmentAccessoryIdArray)) end end)
    end end)
    section='hunt log';local log=s._EnemyReport
    each(log._Boss,function(v) if num(v.SlayingNum)>0 or num(v.CaptureNum)>0 then put('BOSS',v.FixedId,v.SlayingNum,v.CaptureNum,v.MixSize,v.MaxSize) end end)
    each(log._Zako,function(v) if num(v.SlayingNum)>0 then put('SMALL',v.FixedId,v.SlayingNum) end end)
    each(log._Animal,function(v) if num(v.CaptureNum)>0 then put('ANIMAL',v.FixedId,v.CaptureNum) end end)
    each(log._AnimalFishing,function(v) if num(v.CaptureNum)>0 then put('FISH',v.FixedId,v.CaptureNum,v.MaxSize,v.MaxWeight) end end)
    section='quests';local q=s._HunterProfile._QuestClearCounter
    each(q._ClearNumPerStage,function(v) if num(v.Num)>0 then put('AREA',v.StageFixedId,v.Num) end end)
    each(q._ClearNumPerCategory,function(v) if num(v.Num)>0 then put('QUEST',v.CategoryFixedId,v.Num,arr(v.MainWeaponUseNum),arr(v.SubWeaponUseNum)) end end)
    section='Palico';put('PETNOW',arr(e._OtEquipIndex.Index))
    each(e._OtEquipBox,function(v,i) if num(v.Series)>=0 and num(v.Category)>=0 then put('PET',i,v.Category,v.Series) end end)
    section='pouch';each(s._ItemMySet._Data,function(v,i) each(v._PouchItem,function(w) if num(w.Num)>0 then put('POUCHSET',i,w.ItemIdFixed,w.Num) end end) end)
    section='collections';each(s._Collection._CollectionNPC,function(v,i) each(v._CollectionItem,function(w) if num(w.Num)>0 then put('HARVEST',i,v.NPCFixedId,w.ItemIdFixed,w.Num) end end) end)
    assert(rows.EQ and rows.BOXITEM and rows.NOW[1][1]>=0)
    return {format='hunter-journal/1',rows=rows,counts=counts,total=total,exported=os.time()}
end
local function save()
    section='loaded hunter'
    local s=sdk.get_managed_singleton('app.SaveDataManager'):call('getCurrentUserSaveData()')
    local record=capture(s);section='local export'
    local file='HunterJournal.json';json.dump_file(file,record)
    local check=json.load_file(file);assert(check and check.exported==record.exported and check.total==record.total)
    status='Exported HunterJournal.json | '..record.counts.EQ..' pieces. Open Hunter Journal > Refresh.'
end
re.on_draw_ui(function()
    if imgui.tree_node('Hunter Journal') then
        if imgui.button('Export current hunter') then
            local ok=pcall(save);if not ok then status='Could not export: '..section..'. Check your version and load a hunter.' end
        end
        imgui.text(status);imgui.tree_pop()
    end
end)
