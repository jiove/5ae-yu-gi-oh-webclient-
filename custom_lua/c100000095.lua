-- Tenacious Soul
-- Tenacious Soul
local s,id=GetID()
function s.initial_effect(c)
    -- When a monster you control is destroyed, Special Summon it in Defense
    local e1=Effect.CreateEffect(c)
    e1:SetType(EFFECT_TYPE_FIELD+EFFECT_TYPE_TRIGGER_O)
    e1:SetCode(EVENT_DESTROYED)
    e1:SetRange(LOCATION_SZONE)
    e1:SetCondition(s.condition)
    e1:SetTarget(s.target)
    e1:SetOperation(s.operation)
    c:RegisterEffect(e1)
end
function s.condition(e,tp,eg,ep,ev,re,r,rp)
    return eg:IsExists(function(c) return c:GetPreviousControler()==tp end,1,nil)
end
function s.target(e,tp,eg,ep,ev,re,r,rp,chk)
    if chk==0 then return Duel.GetLocationCount(tp,LOCATION_MZONE)>0 end
    Duel.SetOperationInfo(0,CATEGORY_SPECIAL_SUMMON,eg,1,0,0)
end
function s.operation(e,tp,eg,ep,ev,re,r,rp)
    Duel.SpecialSummon(eg,0,tp,tp,false,false,POS_FACEUP_DEFENSE)
end
