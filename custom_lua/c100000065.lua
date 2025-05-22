-- Nazi Sniper
-- Nazi Sniper
local s,id=GetID()
function s.initial_effect(c)
    -- Piercing damage
    local e1=Effect.CreateEffect(c)
    e1:SetDescription(aux.Stringid(id,0))
    e1:SetType(EFFECT_TYPE_SINGLE)
    e1:SetCode(EFFECT_PIERCE)
    e1:SetValue(PIERCING_DAMAGE)
    c:RegisterEffect(e1)
end
