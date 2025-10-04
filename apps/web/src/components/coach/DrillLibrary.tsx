'use client';

import { useState, useEffect } from 'react';
import styled from 'styled-components';
import { WebButton, soccerTheme } from '@soccer-coach/design-system';

const LibraryContainer = styled.div`
  background: ${soccerTheme.colors.background.primary};
  border-radius: ${soccerTheme.borderRadius.xl};
  padding: ${soccerTheme.spacing[6]};
  box-shadow: ${soccerTheme.shadows.md};
`;

const LibraryHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: ${soccerTheme.spacing[6]};
  flex-wrap: wrap;
  gap: ${soccerTheme.spacing[4]};
`;

const Title = styled.h2`
  font-size: ${soccerTheme.typography.fontSize['2xl']};
  font-weight: ${soccerTheme.typography.fontWeight.bold};
  color: ${soccerTheme.colors.primary[700]};
  margin: 0;
`;

const FilterSection = styled.div`
  display: flex;
  gap: ${soccerTheme.spacing[4]};
  align-items: center;
  flex-wrap: wrap;
`;

const FilterGroup = styled.div`
  display: flex;
  align-items: center;
  gap: ${soccerTheme.spacing[2]};
`;

const FilterLabel = styled.label`
  font-size: ${soccerTheme.typography.fontSize.sm};
  font-weight: ${soccerTheme.typography.fontWeight.medium};
  color: ${soccerTheme.colors.gray[700]};
`;

const FilterSelect = styled.select`
  padding: ${soccerTheme.spacing[2]} ${soccerTheme.spacing[3]};
  border: 1px solid ${soccerTheme.colors.gray[300]};
  border-radius: ${soccerTheme.borderRadius.md};
  font-size: ${soccerTheme.typography.fontSize.sm};
  background: ${soccerTheme.colors.background.primary};
  color: ${soccerTheme.colors.gray[700]};
  min-width: 120px;

  &:focus {
    outline: none;
    border-color: ${soccerTheme.colors.primary[500]};
    box-shadow: 0 0 0 3px ${soccerTheme.colors.primary[100]};
  }
`;

const SearchInput = styled.input`
  padding: ${soccerTheme.spacing[2]} ${soccerTheme.spacing[3]};
  border: 1px solid ${soccerTheme.colors.gray[300]};
  border-radius: ${soccerTheme.borderRadius.md};
  font-size: ${soccerTheme.typography.fontSize.sm};
  background: ${soccerTheme.colors.background.primary};
  color: ${soccerTheme.colors.gray[700]};
  min-width: 200px;

  &:focus {
    outline: none;
    border-color: ${soccerTheme.colors.primary[500]};
    box-shadow: 0 0 0 3px ${soccerTheme.colors.primary[100]};
  }

  &::placeholder {
    color: ${soccerTheme.colors.gray[400]};
  }
`;

const DrillGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: ${soccerTheme.spacing[6]};
`;

const DrillCard = styled.div`
  background: ${soccerTheme.colors.background.primary};
  border: 1px solid ${soccerTheme.colors.gray[200]};
  border-radius: ${soccerTheme.borderRadius.lg};
  padding: ${soccerTheme.spacing[5]};
  transition: all ${soccerTheme.animation.duration.normal} ${soccerTheme.animation.easing.out};

  &:hover {
    border-color: ${soccerTheme.colors.primary[300]};
    box-shadow: ${soccerTheme.shadows.md};
    transform: translateY(-2px);
  }
`;

const DrillHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: ${soccerTheme.spacing[4]};
`;

const DrillTitle = styled.h3`
  font-size: ${soccerTheme.typography.fontSize.xl};
  font-weight: ${soccerTheme.typography.fontWeight.semibold};
  color: ${soccerTheme.colors.primary[600]};
  margin: 0;
  flex: 1;
`;

const SkillBadge = styled.span<{ level: string }>`
  padding: ${soccerTheme.spacing[1]} ${soccerTheme.spacing[2]};
  border-radius: ${soccerTheme.borderRadius.full};
  font-size: ${soccerTheme.typography.fontSize.xs};
  font-weight: ${soccerTheme.typography.fontWeight.medium};
  background: ${props => {
    switch (props.level) {
      case 'beginner': return soccerTheme.colors.success;
      case 'intermediate': return soccerTheme.colors.warning;
      case 'advanced': return soccerTheme.colors.error;
      default: return soccerTheme.colors.gray[400];
    }
  }};
  color: ${soccerTheme.colors.text.light};
`;

const DrillDescription = styled.p`
  color: ${soccerTheme.colors.gray[600]};
  font-size: ${soccerTheme.typography.fontSize.base};
  line-height: ${soccerTheme.typography.lineHeight.relaxed};
  margin-bottom: ${soccerTheme.spacing[4]};
`;

const DrillMeta = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${soccerTheme.spacing[4]};
  margin-bottom: ${soccerTheme.spacing[4]};
`;

const MetaItem = styled.div`
  display: flex;
  align-items: center;
  gap: ${soccerTheme.spacing[1]};
  font-size: ${soccerTheme.typography.fontSize.sm};
  color: ${soccerTheme.colors.gray[600]};
`;

const MetaIcon = styled.span`
  font-size: 1.2em;
`;

const TagContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${soccerTheme.spacing[2]};
  margin-bottom: ${soccerTheme.spacing[4]};
`;

const Tag = styled.span`
  background: ${soccerTheme.colors.primary[100]};
  color: ${soccerTheme.colors.primary[700]};
  padding: ${soccerTheme.spacing[1]} ${soccerTheme.spacing[2]};
  border-radius: ${soccerTheme.borderRadius.full};
  font-size: ${soccerTheme.typography.fontSize.xs};
  font-weight: ${soccerTheme.typography.fontWeight.medium};
`;

const DrillActions = styled.div`
  display: flex;
  gap: ${soccerTheme.spacing[3]};
  justify-content: flex-end;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: ${soccerTheme.spacing[12]};
  color: ${soccerTheme.colors.gray[500]};
`;

const EmptyIcon = styled.div`
  font-size: 4rem;
  margin-bottom: ${soccerTheme.spacing[4]};
`;

const EmptyTitle = styled.h3`
  font-size: ${soccerTheme.typography.fontSize.xl};
  color: ${soccerTheme.colors.gray[600]};
  margin-bottom: ${soccerTheme.spacing[2]};
`;

const EmptyDescription = styled.p`
  font-size: ${soccerTheme.typography.fontSize.base};
  margin-bottom: ${soccerTheme.spacing[6]};
  max-width: 400px;
  margin-left: auto;
  margin-right: auto;
`;

interface Drill {
  id: string;
  name: string;
  description: string;
  category: string;
  skillLevel: 'beginner' | 'intermediate' | 'advanced';
  durationMinutes: number;
  minPlayers: number;
  maxPlayers?: number;
  equipmentNeeded: string[];
  tags: string[];
  instructions?: string;
}

interface DrillLibraryProps {
  onDrillSelect?: (drill: Drill) => void;
  onCreateSession?: (drills: Drill[]) => void;
}

export const DrillLibrary: React.FC<DrillLibraryProps> = ({
  onDrillSelect,
  onCreateSession
}) => {
  const [drills, setDrills] = useState<Drill[]>([]);
  const [filteredDrills, setFilteredDrills] = useState<Drill[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDrills, setSelectedDrills] = useState<Set<string>>(new Set());

  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedSkillLevel, setSelectedSkillLevel] = useState('');

  // Fetch drills from API
  useEffect(() => {
    const fetchDrills = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/drills');
        const data = await response.json();
        setDrills(data.drills || []);
        setFilteredDrills(data.drills || []);
      } catch (error) {
        console.error('Error fetching drills:', error);
        // Mock data for demo
        const mockDrills: Drill[] = [
          {
            id: 'drill_1',
            name: 'Basic Passing Drill',
            description: 'Fundamental passing technique focusing on accuracy and weight of pass',
            category: 'passing',
            skillLevel: 'beginner',
            durationMinutes: 15,
            minPlayers: 2,
            maxPlayers: 20,
            equipmentNeeded: ['soccer balls', 'cones'],
            tags: ['passing', 'fundamentals', 'technique'],
            instructions: 'Players pair up and pass back and forth, focusing on proper technique'
          },
          {
            id: 'drill_2',
            name: 'Shooting Under Pressure',
            description: 'Shooting drill that simulates game-like pressure situations',
            category: 'shooting',
            skillLevel: 'intermediate',
            durationMinutes: 20,
            minPlayers: 4,
            maxPlayers: 12,
            equipmentNeeded: ['soccer balls', 'cones', 'goal'],
            tags: ['shooting', 'pressure', 'finishing'],
            instructions: 'Players dribble through cones then shoot on goal with defender pressure'
          }
        ];
        setDrills(mockDrills);
        setFilteredDrills(mockDrills);
      } finally {
        setLoading(false);
      }
    };

    fetchDrills();
  }, []);

  // Filter drills based on search and filters
  useEffect(() => {
    let filtered = drills;

    if (searchTerm) {
      filtered = filtered.filter(drill =>
        drill.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        drill.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        drill.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    if (selectedCategory) {
      filtered = filtered.filter(drill => drill.category === selectedCategory);
    }

    if (selectedSkillLevel) {
      filtered = filtered.filter(drill => drill.skillLevel === selectedSkillLevel);
    }

    setFilteredDrills(filtered);
  }, [drills, searchTerm, selectedCategory, selectedSkillLevel]);

  const categories = [...new Set(drills.map(drill => drill.category))];
  const skillLevels = ['beginner', 'intermediate', 'advanced'];

  const handleDrillSelect = (drill: Drill) => {
    setSelectedDrills(prev => {
      const newSet = new Set(prev);
      if (newSet.has(drill.id)) {
        newSet.delete(drill.id);
      } else {
        newSet.add(drill.id);
      }
      return newSet;
    });

    if (onDrillSelect) {
      onDrillSelect(drill);
    }
  };

  const handleCreateSession = () => {
    const sessionDrills = drills.filter(drill => selectedDrills.has(drill.id));
    if (onCreateSession) {
      onCreateSession(sessionDrills);
    }
  };

  if (loading) {
    return (
      <LibraryContainer>
        <div style={{ textAlign: 'center', padding: soccerTheme.spacing[8] }}>
          <div style={{ fontSize: '2rem', marginBottom: soccerTheme.spacing[4] }}>⚽</div>
          <div>Loading drill library...</div>
        </div>
      </LibraryContainer>
    );
  }

  return (
    <LibraryContainer>
      <LibraryHeader>
        <Title>📚 Drill Library</Title>

        <FilterSection>
          <FilterGroup>
            <FilterLabel htmlFor="search">Search:</FilterLabel>
            <SearchInput
              id="search"
              type="text"
              placeholder="Search drills..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </FilterGroup>

          <FilterGroup>
            <FilterLabel htmlFor="category">Category:</FilterLabel>
            <FilterSelect
              id="category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </option>
              ))}
            </FilterSelect>
          </FilterGroup>

          <FilterGroup>
            <FilterLabel htmlFor="skillLevel">Skill Level:</FilterLabel>
            <FilterSelect
              id="skillLevel"
              value={selectedSkillLevel}
              onChange={(e) => setSelectedSkillLevel(e.target.value)}
            >
              <option value="">All Levels</option>
              {skillLevels.map(level => (
                <option key={level} value={level}>
                  {level.charAt(0).toUpperCase() + level.slice(1)}
                </option>
              ))}
            </FilterSelect>
          </FilterGroup>
        </FilterSection>
      </LibraryHeader>

      {selectedDrills.size > 0 && (
        <div style={{ marginBottom: soccerTheme.spacing[6], textAlign: 'right' }}>
          <WebButton
            title={`Create Session (${selectedDrills.size} drills)`}
            variant="primary"
            size="lg"
            onClick={handleCreateSession}
          />
        </div>
      )}

      {filteredDrills.length === 0 ? (
        <EmptyState>
          <EmptyIcon>🔍</EmptyIcon>
          <EmptyTitle>No drills found</EmptyTitle>
          <EmptyDescription>
            Try adjusting your search terms or filters to find the drills you're looking for.
          </EmptyDescription>
          <WebButton
            title="Clear Filters"
            variant="outline"
            onClick={() => {
              setSearchTerm('');
              setSelectedCategory('');
              setSelectedSkillLevel('');
            }}
          />
        </EmptyState>
      ) : (
        <DrillGrid>
          {filteredDrills.map((drill) => (
            <DrillCard key={drill.id}>
              <DrillHeader>
                <DrillTitle>{drill.name}</DrillTitle>
                <SkillBadge level={drill.skillLevel}>
                  {drill.skillLevel}
                </SkillBadge>
              </DrillHeader>

              <DrillDescription>{drill.description}</DrillDescription>

              <DrillMeta>
                <MetaItem>
                  <MetaIcon>⏱️</MetaIcon>
                  {drill.durationMinutes} min
                </MetaItem>
                <MetaItem>
                  <MetaIcon>👥</MetaIcon>
                  {drill.minPlayers}{drill.maxPlayers ? `-${drill.maxPlayers}` : '+'} players
                </MetaItem>
                <MetaItem>
                  <MetaIcon>🏷️</MetaIcon>
                  {drill.category}
                </MetaItem>
              </DrillMeta>

              <TagContainer>
                {drill.tags.map((tag, index) => (
                  <Tag key={index}>#{tag}</Tag>
                ))}
              </TagContainer>

              <DrillActions>
                <WebButton
                  title={selectedDrills.has(drill.id) ? "Selected" : "Select"}
                  variant={selectedDrills.has(drill.id) ? "primary" : "outline"}
                  size="sm"
                  onClick={() => handleDrillSelect(drill)}
                />
                <WebButton
                  title="View Details"
                  variant="ghost"
                  size="sm"
                  onClick={() => console.log('View drill details:', drill.id)}
                />
              </DrillActions>
            </DrillCard>
          ))}
        </DrillGrid>
      )}
    </LibraryContainer>
  );
};