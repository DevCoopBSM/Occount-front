import React, { useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { isAxiosError } from 'axios';
import { apiClient } from 'api/client';
import { useAuth } from 'contexts/authContext';
import { clearAuthStorage } from 'utils/Axios';
import * as K from './style';

type ApproveState =
  | { step: 'confirm'; error: string | null }
  | { step: 'approving' }
  | { step: 'approved' }
  | { step: 'failed'; message: string };

const resolveErrorMessage = (error: unknown): string => {
  if (!isAxiosError(error) || !error.response) {
    return '서비스에 연결할 수 없습니다. 잠시 후 다시 시도해주세요.';
  }
  const { status, data } = error.response;
  if (status === 404) {
    return '유효하지 않은 QR입니다. 키오스크에 표시된 QR을 다시 찍어주세요.';
  }
  if (status === 409) {
    return (
      (data as { message?: string })?.message ??
      '만료되었거나 이미 사용된 QR입니다. 키오스크에 표시된 새 QR을 다시 찍어주세요.'
    );
  }
  return '로그인 승인에 실패했습니다. 잠시 후 다시 시도해주세요.';
};

const KioskLogin: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session');
  const { user } = useAuth();
  const [state, setState] = useState<ApproveState>(
    sessionId
      ? { step: 'confirm', error: null }
      : { step: 'failed', message: '잘못된 QR입니다. 키오스크에 표시된 QR을 다시 찍어주세요.' }
  );

  const handleApprove = async () => {
    if (!sessionId || state.step === 'approving') return;
    setState({ step: 'approving' });
    try {
      await apiClient.post(
        `auth/kiosk/qr-sessions/${encodeURIComponent(sessionId)}/approve`,
        undefined,
        { skipGlobalError: true, skipAuthRedirect: true }
      );
      setState({ step: 'approved' });
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 401) {
        // 토큰 만료: 다시 로그인한 뒤 이 페이지(세션 쿼리 포함)로 돌아온다.
        clearAuthStorage();
        navigate('/login', {
          replace: true,
          state: {
            from: `${location.pathname}${location.search}`,
            message: '로그인이 만료되었습니다. 다시 로그인해주세요.',
          },
        });
        return;
      }
      const message = resolveErrorMessage(error);
      const status = isAxiosError(error) ? error.response?.status : undefined;
      // 404/409는 QR 자체가 더 이상 쓸 수 없으므로 재시도 버튼 없이 안내만 한다.
      setState(
        status === 404 || status === 409
          ? { step: 'failed', message }
          : { step: 'confirm', error: message }
      );
    }
  };

  return (
    <K.Container>
      <K.Card>
        <K.Logo src="/assets/occount-logo.svg" alt="오카운트" />

        {(state.step === 'confirm' || state.step === 'approving') && (
          <>
            <K.Title>이 키오스크에서 로그인할까요?</K.Title>
            <K.Description>
              {user?.name ? <strong>{user.name}</strong> : '내 계정'} 으로 키오스크에 로그인합니다.
              <br />
              본인이 직접 키오스크 앞에 있을 때만 승인해주세요.
            </K.Description>
            {state.step === 'confirm' && state.error && <K.Error>{state.error}</K.Error>}
            <K.ButtonGroup>
              <K.SecondaryButton type="button" onClick={() => navigate('/')}>
                취소
              </K.SecondaryButton>
              <K.PrimaryButton
                type="button"
                onClick={handleApprove}
                disabled={state.step === 'approving'}
              >
                {state.step === 'approving' ? '승인 중...' : '로그인 승인'}
              </K.PrimaryButton>
            </K.ButtonGroup>
          </>
        )}

        {state.step === 'approved' && (
          <>
            <K.Title>로그인을 승인했어요</K.Title>
            <K.Description>키오스크 화면에서 결제를 이어서 진행해주세요.</K.Description>
            <K.ButtonGroup>
              <K.PrimaryButton type="button" onClick={() => navigate('/')}>
                확인
              </K.PrimaryButton>
            </K.ButtonGroup>
          </>
        )}

        {state.step === 'failed' && (
          <>
            <K.Title>로그인할 수 없어요</K.Title>
            <K.Description>{state.message}</K.Description>
            <K.ButtonGroup>
              <K.PrimaryButton type="button" onClick={() => navigate('/')}>
                홈으로
              </K.PrimaryButton>
            </K.ButtonGroup>
          </>
        )}
      </K.Card>
    </K.Container>
  );
};

export default KioskLogin;
