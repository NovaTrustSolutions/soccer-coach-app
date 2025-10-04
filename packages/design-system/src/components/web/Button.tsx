import React from 'react';
import styled from 'styled-components';
import { soccerTheme } from '../../theme/soccer-theme';

export interface ButtonProps {
  title: string;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
}

interface StyledButtonProps {
  $variant: 'primary' | 'secondary' | 'outline' | 'ghost';
  $size: 'sm' | 'md' | 'lg';
  $disabled: boolean;
  $loading: boolean;
  $fullWidth: boolean;
}

const StyledButton = styled.button<StyledButtonProps>`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: ${soccerTheme.spacing[2]};
  border-radius: ${soccerTheme.borderRadius.lg};
  font-family: ${soccerTheme.typography.fontFamily.primary};
  font-weight: 600;
  text-decoration: none;
  border: none;
  cursor: pointer;
  transition: all ${soccerTheme.animation.duration.fast} ${soccerTheme.animation.easing.out};
  position: relative;
  overflow: hidden;

  ${({ $size }) => {
    switch ($size) {
      case 'sm':
        return `
          padding: ${soccerTheme.spacing[2]} ${soccerTheme.spacing[4]};
          font-size: ${soccerTheme.typography.fontSize.sm};
          min-height: ${soccerTheme.components.button.height.sm};
        `;
      case 'lg':
        return `
          padding: ${soccerTheme.components.button.padding.lg};
          font-size: ${soccerTheme.typography.fontSize.xl};
          min-height: ${soccerTheme.components.button.height.lg};
        `;
      default:
        return `
          padding: ${soccerTheme.components.button.padding.md};
          font-size: ${soccerTheme.typography.fontSize.base};
          min-height: ${soccerTheme.components.button.height.md};
        `;
    }
  }}

  ${({ $fullWidth }) =>
    $fullWidth &&
    `
    width: 100%;
  `}

  ${({ $variant, $disabled }) => {
    if ($disabled) {
      return `
        background-color: ${soccerTheme.colors.gray[400]};
        color: ${soccerTheme.colors.gray[600]};
        cursor: not-allowed;
        opacity: 0.6;
      `;
    }

    switch ($variant) {
      case 'primary':
        return `
          background-color: ${soccerTheme.colors.primary[600]};
          color: ${soccerTheme.colors.text.light};

          &:hover {
            background-color: ${soccerTheme.colors.primary[700]};
            transform: translateY(-1px);
            box-shadow: ${soccerTheme.shadows.lg};
          }

          &:active {
            transform: translateY(0);
            box-shadow: ${soccerTheme.shadows.md};
          }
        `;
      case 'secondary':
        return `
          background-color: ${soccerTheme.colors.secondary[100]};
          color: ${soccerTheme.colors.text.primary};

          &:hover {
            background-color: ${soccerTheme.colors.secondary[200]};
            transform: translateY(-1px);
          }
        `;
      case 'outline':
        return `
          background-color: transparent;
          color: ${soccerTheme.colors.primary[600]};
          border: 2px solid ${soccerTheme.colors.primary[600]};

          &:hover {
            background-color: ${soccerTheme.colors.primary[50]};
            border-color: ${soccerTheme.colors.primary[700]};
            color: ${soccerTheme.colors.primary[700]};
          }
        `;
      case 'ghost':
        return `
          background-color: transparent;
          color: ${soccerTheme.colors.primary[600]};

          &:hover {
            background-color: ${soccerTheme.colors.primary[50]};
          }
        `;
      default:
        return '';
    }
  }}

  ${({ $loading }) =>
    $loading &&
    `
    cursor: wait;
    opacity: 0.7;
  `}
`;

const LoadingSpinner = styled.div`
  width: 16px;
  height: 16px;
  border: 2px solid transparent;
  border-top: 2px solid currentColor;
  border-radius: 50%;
  animation: spin 1s linear infinite;

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

export const Button: React.FC<ButtonProps> = ({
  title,
  onClick,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  className,
  type = 'button',
}) => {
  return (
    <StyledButton
      $variant={variant}
      $size={size}
      $disabled={disabled}
      $loading={loading}
      $fullWidth={fullWidth}
      onClick={disabled || loading ? undefined : onClick}
      disabled={disabled || loading}
      className={className}
      type={type}
    >
      {loading ? (
        <LoadingSpinner />
      ) : (
        <>
          {leftIcon && leftIcon}
          <span>{title}</span>
          {rightIcon && rightIcon}
        </>
      )}
    </StyledButton>
  );
};