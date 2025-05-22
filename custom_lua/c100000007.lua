-- Call of the Shadows
-- Call of the Shadows
local s,id=GetID()
function s.initial_effect(c)
    -- When a monster you control is destroyed by battle, add it to your hand instead
    local e1=Effect.CreateEffect(c)
    e1:SetType(EFFECT_TYPE_FIELD+EFFECT_TYPE_CONTINUOUS)
    e1:SetCode(EVENT_BATTLE_DESTROYED)
    e1:SetRange(LOCATION_SZONE)
    e1:SetCondition(s.condition)
    e1:SetOperation(s.operation)
    c:RegisterEffect(e1)
end
function s.filter(c,tp)
    return c:IsType(TYPE_MONSTER) and c:GetPreviousControler()==tp and c:IsLocation(LOCATION_GRAVE)
end
function s.condition(e,tp,eg,ep,ev,re,r,rp)
    return eg:IsExists(s.filter,1,nil,tp)
end
function s.operation(e,tp,eg,ep,ev,re,r,rp)
    local g=eg:Filter(s.filter,nil,tp)
    if #g>0 then
        Duel.SendtoHand(g,nil,REASON_EFFECT)
    end
end
