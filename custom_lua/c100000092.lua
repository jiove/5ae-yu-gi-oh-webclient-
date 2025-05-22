-- Storm of Thorns
-- Storm of Thorns
local s,id=GetID()
function s.initial_effect(c)
    -- Continuous: during battle phase, all attacking monsters lose 300 ATK
    local e1=Effect.CreateEffect(c)
    e1:SetDescription(aux.Stringid(id,0))
    e1:SetCategory(CATEGORY_ATKCHANGE)
    e1:SetType(EFFECT_TYPE_FIELD)
    e1:SetCode(EFFECT_UPDATE_ATTACK)
    e1:SetRange(LOCATION_SZONE)
    e1:SetTargetRange(LOCATION_MZONE,LOCATION_MZONE)
    e1:SetTarget(s.atktg)
    e1:SetValue(-300)
    c:RegisterEffect(e1)
end
function s.atktg(e,c)
    return c:IsAttackPos() and c:IsFaceup()
end
