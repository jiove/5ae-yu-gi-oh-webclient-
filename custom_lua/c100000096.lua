-- Tony El Machico
-- Tony El Machico
local s,id=GetID()
function s.initial_effect(c)
    -- Cannot be targeted while in Defense Position
    local e1=Effect.CreateEffect(c)
    e1:SetType(EFFECT_TYPE_SINGLE)
    e1:SetCode(EFFECT_CANNOT_BE_EFFECT_TARGET)
    e1:SetProperty(EFFECT_FLAG_SINGLE_RANGE)
    e1:SetRange(LOCATION_MZONE)
    e1:SetCondition(s.defcon)
    e1:SetValue(aux.tgoval)
    c:RegisterEffect(e1)
end
function s.defcon(e)
    return e:GetHandler():IsDefensePos()
end
