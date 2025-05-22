-- Genejam Speaker
-- GeneJam Speaker
local s,id=GetID()
function s.initial_effect(c)
    -- Once per turn: cannot be destroyed by battle
    local e1=Effect.CreateEffect(c)
    e1:SetDescription(aux.Stringid(id,0))
    e1:SetType(EFFECT_TYPE_SINGLE)
    e1:SetCode(EFFECT_INDESTRUCTABLE_BATTLE)
    e1:SetCountLimit(1,id)
    e1:SetValue(1)
    c:RegisterEffect(e1)
end
