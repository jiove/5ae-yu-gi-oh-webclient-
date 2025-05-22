-- Veil of Deception
-- Veil of Deception
local s,id=GetID()
function s.initial_effect(c)
    -- When this card is activated: look at 1 random card in opponent's hand; if monster, they discard it
    local e1=Effect.CreateEffect(c)
    e1:SetType(EFFECT_TYPE_ACTIVATE)
    e1:SetCode(EVENT_FREE_CHAIN)
    e1:SetOperation(s.operation)
    c:RegisterEffect(e1)
end
function s.operation(e,tp,eg,ep,ev,re,r,rp)
    local g=Duel.GetFieldGroup(1-tp,LOCATION_HAND,0):RandomSelect(tp,1)
    local tc=g:GetFirst()
    Duel.ConfirmCards(tp,tc)
    if tc:IsType(TYPE_MONSTER) then
        Duel.SendtoGrave(tc,REASON_EFFECT+REASON_DISCARD)
    end
end
