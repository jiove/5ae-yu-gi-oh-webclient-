-- Shield of the Brave
-- Shield of the Brave
local s,id=GetID()
function s.initial_effect(c)
    -- When a monster you control is targeted for an attack: it gains 600 DEF
    local e1=Effect.CreateEffect(c)
    e1:SetDescription(aux.Stringid(id,0))
    e1:SetCategory(CATEGORY_DEFCHANGE)
    e1:SetType(EFFECT_TYPE_ACTIVATE)
    e1:SetCode(EVENT_BE_BATTLE_TARGET)
    e1:SetCondition(s.condition)
    e1:SetOperation(s.operation)
    c:RegisterEffect(e1)
end
function s.condition(e,tp,eg,ep,ev,re,r,rp)
    local at=Duel.GetAttackTarget()
    return at and at:IsControler(tp) and at:IsFaceup()
end
function s.operation(e,tp,eg,ep,ev,re,r,rp)
    local tc=Duel.GetAttackTarget()
    if tc and tc:IsControler(tp) and tc:IsFaceup() and tc:IsRelateToBattle() then
        -- Gain 600 DEF
        local e1=Effect.CreateEffect(e:GetHandler())
        e1:SetDescription(aux.Stringid(id,1))
        e1:SetType(EFFECT_TYPE_SINGLE)
        e1:SetProperty(EFFECT_FLAG_CLIENT_HINT)
        e1:SetCode(EFFECT_UPDATE_DEFENSE)
        e1:SetValue(600)
        e1:SetReset(RESET_EVENT+RESETS_STANDARD+RESET_PHASE+PHASE_END)
        tc:RegisterEffect(e1)
    end
end
