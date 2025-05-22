-- Psychic Glow
-- Psychic Glow
local s,id=GetID()
function s.initial_effect(c)
    -- Opponent's monsters cannot attack for 2 turns
    local e1=Effect.CreateEffect(c)
    e1:SetDescription(aux.Stringid(id,0))
    e1:SetCategory(CATEGORY_DISABLE)
    e1:SetType(EFFECT_TYPE_ACTIVATE)
    e1:SetCode(EVENT_FREE_CHAIN)
    e1:SetOperation(s.operation)
    c:RegisterEffect(e1)
end
function s.operation(e,tp,eg,ep,ev,re,r,rp)
    -- Cannot attack for 2 turns
    local e1=Effect.CreateEffect(e:GetHandler())
    e1:SetDescription(aux.Stringid(id,1))
    e1:SetType(EFFECT_TYPE_FIELD)
    e1:SetCode(EFFECT_CANNOT_ATTACK)
    e1:SetProperty(EFFECT_FLAG_PLAYER_TARGET+EFFECT_FLAG_CLIENT_HINT)
    e1:SetTargetRange(0,1)
    e1:SetReset(RESET_PHASE+PHASE_END,4)
    Duel.RegisterEffect(e1,tp)
    
    -- Count turns for both players
    local turn_count = 0
    local count_e = Effect.CreateEffect(e:GetHandler())
    count_e:SetType(EFFECT_TYPE_FIELD+EFFECT_TYPE_CONTINUOUS)
    count_e:SetCode(EVENT_PHASE+PHASE_END)
    count_e:SetCountLimit(1)
    count_e:SetCondition(function(e,tp,eg,ep,ev,re,r,rp) return Duel.GetTurnPlayer()~=tp end)
    count_e:SetOperation(function(e,tp,eg,ep,ev,re,r,rp)
        turn_count = turn_count + 1
        if turn_count >= 2 then
            e:Reset()
        end
    end)
    count_e:SetReset(RESET_PHASE+PHASE_END,4)
    Duel.RegisterEffect(count_e,tp)
    
    -- Game hint
    local hint = {}
    hint[0] = aux.Stringid(id, 2)
    hint[1] = aux.Stringid(id, 3)
    Duel.Hint(HINT_MESSAGE, tp, hint[tp])
    Duel.Hint(HINT_MESSAGE, 1-tp, hint[1-tp])
end
