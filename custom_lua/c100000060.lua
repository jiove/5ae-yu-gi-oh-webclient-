-- Mom Take a Look
-- Mom Take a Look!
local s,id=GetID()
function s.initial_effect(c)
    -- Negate attack and reduce ATK by 500
    local e1=Effect.CreateEffect(c)
    e1:SetDescription(aux.Stringid(id,0))
    e1:SetCategory(CATEGORY_ATKCHANGE)
    e1:SetType(EFFECT_TYPE_ACTIVATE)
    e1:SetCode(EVENT_ATTACK_ANNOUNCE)
    e1:SetTarget(s.target)
    e1:SetOperation(s.operation)
    c:RegisterEffect(e1)
end
function s.target(e,tp,eg,ep,ev,re,r,rp,chk)
    local tc=Duel.GetAttacker()
    if chk==0 then return tc and tc:IsOnField() and tc:IsFaceup() end
end
function s.operation(e,tp,eg,ep,ev,re,r,rp)
    if Duel.NegateAttack() then
        local tc=Duel.GetAttacker()
        if tc and tc:IsRelateToBattle() and tc:IsFaceup() then
            local e1=Effect.CreateEffect(e:GetHandler())
            e1:SetType(EFFECT_TYPE_SINGLE)
            e1:SetCode(EFFECT_UPDATE_ATTACK)
            e1:SetValue(-500)
            e1:SetReset(RESET_EVENT+RESETS_STANDARD+RESET_PHASE+PHASE_END)
            tc:RegisterEffect(e1)
        end
    end
end
