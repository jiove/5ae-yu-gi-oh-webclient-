-- Rippling Evil Eye
-- Rippling Evil Eye
local s,id=GetID()
function s.initial_effect(c)
    -- Continuous: opponent's monsters lose 300 ATK
    local e1=Effect.CreateEffect(c)
    e1:SetDescription(aux.Stringid(id,0))
    e1:SetCategory(CATEGORY_ATKCHANGE)
    e1:SetType(EFFECT_TYPE_FIELD)
    e1:SetCode(EFFECT_UPDATE_ATTACK)
    e1:SetRange(LOCATION_SZONE)
    e1:SetTargetRange(0,LOCATION_MZONE)
    e1:SetTarget(aux.TargetBoolFunction(Card.IsFaceup))
    e1:SetValue(-300)
    c:RegisterEffect(e1)
end
