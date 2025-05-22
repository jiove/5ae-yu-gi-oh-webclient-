-- Echo of Destiny
-- Echo of Destiny
local s,id=GetID()
function s.initial_effect(c)
    -- Continuous: each time a monster is destroyed by battle, inflict 200 damage to its owner
    local e1=Effect.CreateEffect(c)
    e1:SetCategory(CATEGORY_DAMAGE)
    e1:SetType(EFFECT_TYPE_FIELD+EFFECT_TYPE_CONTINUOUS)
    e1:SetCode(EVENT_BATTLE_DESTROYED)
    e1:SetRange(LOCATION_SZONE)
    e1:SetOperation(s.operation)
    c:RegisterEffect(e1)
end
function s.operation(e,tp,eg,ep,ev,re,r,rp)
    local g=eg:Filter(Card.IsType,nil,TYPE_MONSTER)
    for tc in aux.Next(g) do
        Duel.Damage(tc:GetPreviousControler(),200,REASON_EFFECT)
    end
end
