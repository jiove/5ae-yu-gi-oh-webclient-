-- Cursed Arena
-- Cursed Arena
local s,id=GetID()
function s.initial_effect(c)
    -- Field: all monsters gain 300 ATK
    local e1=Effect.CreateEffect(c)
    e1:SetType(EFFECT_TYPE_FIELD)
    e1:SetCode(EFFECT_UPDATE_ATTACK)
    e1:SetRange(LOCATION_FZONE)
    e1:SetTargetRange(LOCATION_MZONE,LOCATION_MZONE)
    e1:SetValue(300)
    c:RegisterEffect(e1)
end
