-- Chains of Oblivion
-- Chains of Oblivion
local s,id=GetID()
function s.initial_effect(c)
    -- Activate and target 1 face-up opponent monster
    local e1=Effect.CreateEffect(c)
    e1:SetCategory(CATEGORY_DISABLE)
    e1:SetType(EFFECT_TYPE_ACTIVATE)
    e1:SetProperty(EFFECT_FLAG_CARD_TARGET)
    e1:SetCode(EVENT_FREE_CHAIN)
    e1:SetTarget(s.target)
    e1:SetOperation(s.activate)
    c:RegisterEffect(e1)
end
function s.filter(c)
    return c:IsFaceup() and c:IsControler(1)
end
function s.target(e,tp,eg,ep,ev,re,r,rp,chk,chkc)
    if chkc then return chkc:IsOnField() and s.filter(chkc) end
    if chk==0 then return Duel.IsExistingTarget(s.filter,tp,0,LOCATION_MZONE,1,nil) end
    Duel.Hint(HINT_SELECTMSG,tp,HINTMSG_FACEUP)
    Duel.SelectTarget(tp,s.filter,tp,0,LOCATION_MZONE,1,1,nil)
end
function s.activate(e,tp,eg,ep,ev,re,r,rp)
    local c=e:GetHandler()
    local tc=Duel.GetFirstTarget()
    if not (tc and tc:IsRelateToEffect(e)) then return end
    -- cannot attack
    local e1=Effect.CreateEffect(c)
    e1:SetType(EFFECT_TYPE_SINGLE)
    e1:SetCode(EFFECT_CANNOT_ATTACK)
    e1:SetReset(RESET_EVENT+RESETS_STANDARD)
    tc:RegisterEffect(e1)
    -- disable effects
    local e2=e1:Clone()
    e2:SetCode(EFFECT_DISABLE)
    tc:RegisterEffect(e2)
    local e3=e1:Clone()
    e3:SetCode(EFFECT_DISABLE_EFFECT)
    tc:RegisterEffect(e3)
    -- keep relationship
    c:SetCardTarget(tc)
    -- remove when either leaves field
    local e4=Effect.CreateEffect(c)
    e4:SetType(EFFECT_TYPE_FIELD+EFFECT_TYPE_CONTINUOUS)
    e4:SetCode(EVENT_LEAVE_FIELD)
    e4:SetLabelObject(tc)
    e4:SetCondition(s.rmcon)
    e4:SetOperation(s.rmop)
    e4:SetReset(RESET_EVENT+RESETS_STANDARD)
    Duel.RegisterEffect(e4,tp)
end
function s.rmcon(e,tp,eg,ep,ev,re,r,rp)
    local tc=e:GetLabelObject()
    return not tc:IsOnField() or not e:GetHandler():IsOnField()
end
function s.rmop(e,tp,eg,ep,ev,re,r,rp)
    Duel.Destroy(e:GetHandler(),REASON_EFFECT)
    e:Reset()
end 