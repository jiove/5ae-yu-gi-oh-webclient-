-- Liminal Playground
-- Liminal Playground
local s,id=GetID()
function s.initial_effect(c)
    -- During opponent's turn, negate passive monster effects
    local e1=Effect.CreateEffect(c)
    e1:SetDescription(aux.Stringid(id,0))
    e1:SetType(EFFECT_TYPE_FIELD)
    e1:SetCode(EFFECT_DISABLE)
    e1:SetRange(LOCATION_SZONE)
    e1:SetTargetRange(0,LOCATION_MZONE)
    e1:SetTarget(s.target)
    e1:SetCondition(s.condition)
    c:RegisterEffect(e1)
    -- Same for effect negation
    local e2=e1:Clone()
    e2:SetCode(EFFECT_DISABLE_EFFECT)
    c:RegisterEffect(e2)
end
function s.condition(e)
    return Duel.GetTurnPlayer()~=e:GetHandlerPlayer()
end
function s.target(e,c)
    return c:IsFaceup()
end
