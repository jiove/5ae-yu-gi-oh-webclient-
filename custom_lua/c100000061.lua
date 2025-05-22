-- Monk of the Cult
-- Monk of the Cult
local s,id=GetID()
function s.initial_effect(c)
    -- Inflict half damage to opponent when attacking directly
    local e1=Effect.CreateEffect(c)
    e1:SetDescription(aux.Stringid(id,0))
    e1:SetType(EFFECT_TYPE_SINGLE)
    e1:SetCode(EFFECT_CHANGE_BATTLE_DAMAGE)
    e1:SetCondition(s.rdcon)
    e1:SetValue(aux.ChangeBattleDamage(1,HALF_DAMAGE))
    c:RegisterEffect(e1)
end
function s.rdcon(e,tp,eg,ep,ev,re,r,rp)
    local c=e:GetHandler()
    return Duel.GetAttacker()==c and Duel.GetAttackTarget()==nil
end
