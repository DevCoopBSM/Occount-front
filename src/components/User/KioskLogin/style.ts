import styled from 'styled-components';

export const Container = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: calc(100vh - 80px);
  background-color: #ffffff;
  padding: 0 20px;
`;

export const Card = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  width: 100%;
  max-width: 420px;
  text-align: center;
  font-family: 'Pretendard', sans-serif;
`;

export const Logo = styled.img`
  width: 160px;
  height: 44px;
  object-fit: contain;
  margin-bottom: 12px;
`;

export const Title = styled.h1`
  color: #111111;
  font-size: 22px;
  font-weight: 700;
  margin: 0;
`;

export const Description = styled.p`
  color: #555555;
  font-size: 15px;
  line-height: 1.6;
  margin: 0;

  strong {
    color: #111111;
  }
`;

export const Error = styled.p`
  color: #e5484d;
  font-size: 14px;
  margin: 0;
`;

export const ButtonGroup = styled.div`
  display: flex;
  gap: 12px;
  width: 100%;
  margin-top: 12px;
`;

const BaseButton = styled.button`
  flex: 1;
  border: none;
  border-radius: 8px;
  padding: 14px 16px;
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.2s ease;

  &:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }
`;

export const PrimaryButton = styled(BaseButton)`
  background-color: #41434c;
  color: #ffffff;

  &:hover:not(:disabled) {
    background-color: #363840;
  }
`;

export const SecondaryButton = styled(BaseButton)`
  background-color: #f1f1f3;
  color: #41434c;

  &:hover:not(:disabled) {
    background-color: #e4e4e8;
  }
`;
