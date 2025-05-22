-- Frozen Dragon
-- Frozen Dragon
local s,id=GetID()
function s.initial_effect(c)
    -- Opponent can't activate cards until end of turn when this card inflicts battle damage
    local e1=Effect.CreateEffect(c)
    e1:SetDescription(aux.Stringid(id,0))
    e1:SetType(EFFECT_TYPE_SINGLE+EFFECT_TYPE_TRIGGER_O)
    e1:SetCode(EVENT_BATTLE_DAMAGE)
    e1:SetCondition(s.con)
    e1:SetOperation(s.op)
    c:RegisterEffect(e1)
end
function s.con(e,tp,eg,ep,ev,re,r,rp)
    return ep~=tp
end
function s.op(e,tp,eg,ep,ev,re,r,rp)
    -- Prevent opponent from activating cards until end of turn
    local e1=Effect.CreateEffect(e:GetHandler())
    e1:SetType(EFFECT_TYPE_FIELD)
    e1:SetProperty(EFFECT_FLAG_PLAYER_TARGET)
    e1:SetCode(EFFECT_CANNOT_ACTIVATE)
    e1:SetTargetRange(0,1)
    e1:SetValue(1)
    e1:SetReset(RESET_PHASE+PHASE_END,1)
    Duel.RegisterEffect(e1,tp)
    -- Announcement for clarity
    Duel.Hint(HINT_MESSAGE,1-tp,aux.Stringid(id,1))
end
