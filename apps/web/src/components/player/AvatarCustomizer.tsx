'use client';

import { useState } from 'react';
import styled from 'styled-components';
import { WebButton, soccerTheme } from '@soccer-coach/design-system';

const CustomizerContainer = styled.div`
  background: ${soccerTheme.colors.background.primary};
  border-radius: ${soccerTheme.borderRadius.xl};
  padding: ${soccerTheme.spacing[6]};
  box-shadow: ${soccerTheme.shadows.md};
`;

const CustomizerHeader = styled.div`
  text-align: center;
  margin-bottom: ${soccerTheme.spacing[6]};
`;

const Title = styled.h3`
  font-size: ${soccerTheme.typography.fontSize['2xl']};
  font-weight: ${soccerTheme.typography.fontWeight.bold};
  color: ${soccerTheme.colors.primary[700]};
  margin-bottom: ${soccerTheme.spacing[2]};
`;

const Subtitle = styled.p`
  font-size: ${soccerTheme.typography.fontSize.base};
  color: ${soccerTheme.colors.gray[600]};
  margin: 0;
`;

const AvatarPreview = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: ${soccerTheme.spacing[8]};
`;

const AvatarContainer = styled.div`
  width: 150px;
  height: 150px;
  border-radius: 50%;
  background: linear-gradient(135deg, ${soccerTheme.colors.primary[400]} 0%, ${soccerTheme.colors.primary[600]} 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 4rem;
  margin-bottom: ${soccerTheme.spacing[4]};
  border: 4px solid ${soccerTheme.colors.text.light};
  box-shadow: ${soccerTheme.shadows.lg};
  position: relative;
  overflow: hidden;
`;

const LevelBadge = styled.div`
  position: absolute;
  top: 10px;
  right: 10px;
  background: ${soccerTheme.colors.secondary[500]};
  color: ${soccerTheme.colors.text.light};
  border-radius: ${soccerTheme.borderRadius.full};
  padding: ${soccerTheme.spacing[1]} ${soccerTheme.spacing[2]};
  font-size: ${soccerTheme.typography.fontSize.sm};
  font-weight: ${soccerTheme.typography.fontWeight.bold};
`;

const AvatarName = styled.div`
  font-size: ${soccerTheme.typography.fontSize.xl};
  font-weight: ${soccerTheme.typography.fontWeight.semibold};
  color: ${soccerTheme.colors.primary[600]};
`;

const CustomizationGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: ${soccerTheme.spacing[6]};
`;

const CustomizationSection = styled.div`
  background: ${soccerTheme.colors.gray[50]};
  border-radius: ${soccerTheme.borderRadius.lg};
  padding: ${soccerTheme.spacing[5]};
`;

const SectionTitle = styled.h4`
  font-size: ${soccerTheme.typography.fontSize.lg};
  font-weight: ${soccerTheme.typography.fontWeight.semibold};
  color: ${soccerTheme.colors.primary[600]};
  margin-bottom: ${soccerTheme.spacing[4]};
`;

const OptionGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(60px, 1fr));
  gap: ${soccerTheme.spacing[3]};
`;

const OptionItem = styled.button<{ selected?: boolean }>`
  width: 60px;
  height: 60px;
  border-radius: ${soccerTheme.borderRadius.lg};
  border: 3px solid ${props => props.selected ? soccerTheme.colors.primary[500] : soccerTheme.colors.gray[300]};
  background: ${props => {
    if (props.selected) return soccerTheme.colors.primary[100];
    return soccerTheme.colors.background.primary;
  }};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  cursor: pointer;
  transition: all ${soccerTheme.animation.duration.fast} ${soccerTheme.animation.easing.out};

  &:hover {
    border-color: ${soccerTheme.colors.primary[400]};
    transform: scale(1.05);
  }
`;

const ColorPalette = styled.div`
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: ${soccerTheme.spacing[2]};
`;

const ColorOption = styled.button<{ color: string; selected?: boolean }>`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 3px solid ${props => props.selected ? soccerTheme.colors.primary[500] : soccerTheme.colors.gray[300]};
  background: ${props => props.color};
  cursor: pointer;
  transition: all ${soccerTheme.animation.duration.fast} ${soccerTheme.animation.easing.out};

  &:hover {
    transform: scale(1.1);
    border-color: ${soccerTheme.colors.primary[400]};
  }
`;

const AccessoryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
  gap: ${soccerTheme.spacing[3]};
`;

const AccessoryItem = styled.button<{ selected?: boolean; unlocked?: boolean }>`
  padding: ${soccerTheme.spacing[3]};
  border-radius: ${soccerTheme.borderRadius.lg};
  border: 2px solid ${props => {
    if (!props.unlocked) return soccerTheme.colors.gray[300];
    return props.selected ? soccerTheme.colors.primary[500] : soccerTheme.colors.gray[300];
  }};
  background: ${props => {
    if (!props.unlocked) return soccerTheme.colors.gray[100];
    return props.selected ? soccerTheme.colors.primary[100] : soccerTheme.colors.background.primary;
  }};
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${soccerTheme.spacing[1]};
  cursor: ${props => props.unlocked ? 'pointer' : 'not-allowed'};
  opacity: ${props => props.unlocked ? 1 : 0.5};
  transition: all ${soccerTheme.animation.duration.fast} ${soccerTheme.animation.easing.out};

  &:hover {
    ${props => props.unlocked && `
      border-color: ${soccerTheme.colors.primary[400]};
      transform: translateY(-2px);
    `}
  }
`;

const AccessoryIcon = styled.div`
  font-size: 1.5rem;
`;

const AccessoryName = styled.div`
  font-size: ${soccerTheme.typography.fontSize.xs};
  color: ${soccerTheme.colors.gray[600]};
  text-align: center;
`;

const LockIcon = styled.div`
  font-size: 0.75rem;
  color: ${soccerTheme.colors.gray[400]};
`;

const ActionButtons = styled.div`
  display: flex;
  gap: ${soccerTheme.spacing[4]};
  justify-content: center;
  margin-top: ${soccerTheme.spacing[8]};
`;

const ProgressSection = styled.div`
  background: ${soccerTheme.colors.background.primary};
  border-radius: ${soccerTheme.borderRadius.lg};
  padding: ${soccerTheme.spacing[5]};
  margin-top: ${soccerTheme.spacing[6]};
  border: 1px solid ${soccerTheme.colors.gray[200]};
`;

const ProgressTitle = styled.h4`
  font-size: ${soccerTheme.typography.fontSize.lg};
  font-weight: ${soccerTheme.typography.fontWeight.semibold};
  color: ${soccerTheme.colors.primary[600]};
  margin-bottom: ${soccerTheme.spacing[4]};
`;

const LevelProgress = styled.div`
  margin-bottom: ${soccerTheme.spacing[4]};
`;

const LevelText = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: ${soccerTheme.spacing[2]};
  font-size: ${soccerTheme.typography.fontSize.sm};
  color: ${soccerTheme.colors.gray[600]};
`;

const ProgressBar = styled.div`
  width: 100%;
  height: 12px;
  background: ${soccerTheme.colors.gray[200]};
  border-radius: ${soccerTheme.borderRadius.full};
  overflow: hidden;
`;

const ProgressFill = styled.div<{ percentage: number }>`
  height: 100%;
  width: ${props => props.percentage}%;
  background: linear-gradient(90deg, ${soccerTheme.colors.primary[400]} 0%, ${soccerTheme.colors.primary[600]} 100%);
  border-radius: ${soccerTheme.borderRadius.full};
  transition: width ${soccerTheme.animation.duration.normal} ${soccerTheme.animation.easing.out};
`;

const XPDisplay = styled.div`
  display: flex;
  align-items: center;
  gap: ${soccerTheme.spacing[2]};
  font-size: ${soccerTheme.typography.fontSize.sm};
  color: ${soccerTheme.colors.gray[600]};
`;

const XPIcon = styled.span`
  font-size: 1.2rem;
`;

interface AvatarItem {
  id: string;
  name: string;
  icon: string;
  unlockedAt: number;
  category: 'hair' | 'face' | 'accessory' | 'outfit';
}

interface AvatarCustomizerProps {
  currentLevel: number;
  currentXP: number;
  xpToNextLevel: number;
  onAvatarUpdate?: (avatarConfig: any) => void;
}

export const AvatarCustomizer = ({
  currentLevel,
  currentXP,
  xpToNextLevel,
  onAvatarUpdate
}: AvatarCustomizerProps) => {
  const [selectedSkinTone, setSelectedSkinTone] = useState('#F4C2A1');
  const [selectedHair, setSelectedHair] = useState('short-brown');
  const [selectedFace, setSelectedFace] = useState('happy');
  const [selectedAccessory, setSelectedAccessory] = useState('none');
  const [selectedOutfit, setSelectedOutfit] = useState('jersey-green');

  const skinTones = [
    '#F4C2A1', '#D4A574', '#8B5A3C', '#4A2C2A',
    '#E8C5B7', '#C8957A', '#8D5524', '#3C2415'
  ];

  const hairStyles: AvatarItem[] = [
    { id: 'short-brown', name: 'Short Brown', icon: '🧑‍🦱', unlockedAt: 1, category: 'hair' },
    { id: 'long-blonde', name: 'Long Blonde', icon: '👩‍🦰', unlockedAt: 2, category: 'hair' },
    { id: 'curly-black', name: 'Curly Black', icon: '🧑‍🦱', unlockedAt: 3, category: 'hair' },
    { id: 'mohawk-red', name: 'Mohawk Red', icon: '🧑‍🦰', unlockedAt: 4, category: 'hair' },
    { id: 'buzzcut-blue', name: 'Buzzcut Blue', icon: '🧑‍🦱', unlockedAt: 5, category: 'hair' }
  ];

  const faceExpressions: AvatarItem[] = [
    { id: 'happy', name: 'Happy', icon: '😊', unlockedAt: 1, category: 'face' },
    { id: 'confident', name: 'Confident', icon: '😎', unlockedAt: 2, category: 'face' },
    { id: 'determined', name: 'Determined', icon: '😤', unlockedAt: 3, category: 'face' },
    { id: 'excited', name: 'Excited', icon: '🤩', unlockedAt: 4, category: 'face' },
    { id: 'victorious', name: 'Victorious', icon: '😤', unlockedAt: 5, category: 'face' }
  ];

  const accessories: AvatarItem[] = [
    { id: 'none', name: 'None', icon: '❌', unlockedAt: 1, category: 'accessory' },
    { id: 'headband', name: 'Headband', icon: '🎀', unlockedAt: 2, category: 'accessory' },
    { id: 'glasses', name: 'Glasses', icon: '👓', unlockedAt: 3, category: 'accessory' },
    { id: 'cap', name: 'Soccer Cap', icon: '🧢', unlockedAt: 4, category: 'accessory' },
    { id: 'crown', name: 'Champion Crown', icon: '👑', unlockedAt: 5, category: 'accessory' }
  ];

  const outfits: AvatarItem[] = [
    { id: 'jersey-green', name: 'Green Jersey', icon: '🟢', unlockedAt: 1, category: 'outfit' },
    { id: 'jersey-blue', name: 'Blue Jersey', icon: '🔵', unlockedAt: 2, category: 'outfit' },
    { id: 'jersey-red', name: 'Red Jersey', icon: '🔴', unlockedAt: 3, category: 'outfit' },
    { id: 'pro-kit', name: 'Pro Kit', icon: '⚽', unlockedAt: 4, category: 'outfit' },
    { id: 'legendary', name: 'Legendary', icon: '⭐', unlockedAt: 5, category: 'outfit' }
  ];

  const handleSaveAvatar = () => {
    const avatarConfig = {
      skinTone: selectedSkinTone,
      hair: selectedHair,
      face: selectedFace,
      accessory: selectedAccessory,
      outfit: selectedOutfit
    };

    if (onAvatarUpdate) {
      onAvatarUpdate(avatarConfig);
    }

    console.log('Avatar saved:', avatarConfig);
  };

  const getAvatarEmoji = () => {
    const hairStyle = hairStyles.find(h => h.id === selectedHair);
    const faceExpr = faceExpressions.find(f => f.id === selectedFace);
    const accessoryItem = accessories.find(a => a.id === selectedAccessory);
    const outfitItem = outfits.find(o => o.id === selectedOutfit);

    // This would be more sophisticated in a real implementation
    return '⚽';
  };

  const progressPercentage = (currentXP / xpToNextLevel) * 100;

  return (
    <CustomizerContainer>
      <CustomizerHeader>
        <Title>🎨 Customize Your Avatar</Title>
        <Subtitle>Unlock new items as you level up and earn achievements!</Subtitle>
      </CustomizerHeader>

      <AvatarPreview>
        <AvatarContainer>
          {getAvatarEmoji()}
          <LevelBadge>Level {currentLevel}</LevelBadge>
        </AvatarContainer>
        <AvatarName>Emma the Soccer Star</AvatarName>

        <ProgressSection>
          <ProgressTitle>⭐ Level Progress</ProgressTitle>
          <LevelProgress>
            <LevelText>
              <span>Level {currentLevel}</span>
              <span>{currentXP} / {xpToNextLevel} XP</span>
            </LevelText>
            <ProgressBar>
              <ProgressFill percentage={progressPercentage} />
            </ProgressBar>
          </LevelProgress>
          <XPDisplay>
            <XPIcon>⚡</XPIcon>
            <span>Next unlock at Level {currentLevel + 1}</span>
          </XPDisplay>
        </ProgressSection>
      </AvatarPreview>

      <CustomizationGrid>
        <CustomizationSection>
          <SectionTitle>🎨 Skin Tone</SectionTitle>
          <ColorPalette>
            {skinTones.map(color => (
              <ColorOption
                key={color}
                color={color}
                selected={selectedSkinTone === color}
                onClick={() => setSelectedSkinTone(color)}
              />
            ))}
          </ColorPalette>
        </CustomizationSection>

        <CustomizationSection>
          <SectionTitle>💇‍♀️ Hair Style</SectionTitle>
          <OptionGrid>
            {hairStyles.map(hair => (
              <OptionItem
                key={hair.id}
                selected={selectedHair === hair.id}
                onClick={() => currentLevel >= hair.unlockedAt && setSelectedHair(hair.id)}
              >
                {hair.icon}
              </OptionItem>
            ))}
          </OptionGrid>
        </CustomizationSection>

        <CustomizationSection>
          <SectionTitle>😊 Expression</SectionTitle>
          <OptionGrid>
            {faceExpressions.map(face => (
              <OptionItem
                key={face.id}
                selected={selectedFace === face.id}
                onClick={() => currentLevel >= face.unlockedAt && setSelectedFace(face.id)}
              >
                {face.icon}
              </OptionItem>
            ))}
          </OptionGrid>
        </CustomizationSection>

        <CustomizationSection>
          <SectionTitle>🧢 Accessories</SectionTitle>
          <AccessoryGrid>
            {accessories.map(accessory => (
              <AccessoryItem
                key={accessory.id}
                selected={selectedAccessory === accessory.id}
                unlocked={currentLevel >= accessory.unlockedAt}
                onClick={() => currentLevel >= accessory.unlockedAt && setSelectedAccessory(accessory.id)}
              >
                <AccessoryIcon>{accessory.icon}</AccessoryIcon>
                <AccessoryName>{accessory.name}</AccessoryName>
                {currentLevel < accessory.unlockedAt && <LockIcon>🔒</LockIcon>}
              </AccessoryItem>
            ))}
          </AccessoryGrid>
        </CustomizationSection>

        <CustomizationSection>
          <SectionTitle>👕 Outfit</SectionTitle>
          <OptionGrid>
            {outfits.map(outfit => (
              <OptionItem
                key={outfit.id}
                selected={selectedOutfit === outfit.id}
                onClick={() => currentLevel >= outfit.unlockedAt && setSelectedOutfit(outfit.id)}
              >
                {outfit.icon}
              </OptionItem>
            ))}
          </OptionGrid>
        </CustomizationSection>
      </CustomizationGrid>

      <ActionButtons>
        <WebButton
          title="Reset to Default"
          variant="outline"
          onClick={() => {
            setSelectedSkinTone('#F4C2A1');
            setSelectedHair('short-brown');
            setSelectedFace('happy');
            setSelectedAccessory('none');
            setSelectedOutfit('jersey-green');
          }}
        />
        <WebButton
          title="Save Avatar"
          variant="primary"
          size="lg"
          onClick={handleSaveAvatar}
        />
      </ActionButtons>
    </CustomizerContainer>
  );
};