/** 摄像头访问服务：处理权限拒绝、设备不可用、非安全上下文等情况 */

export type CameraErrorType =
  | 'insecure_context'
  | 'not_supported'
  | 'permission_denied'
  | 'unavailable'
  | 'unknown'

export interface OpenCameraResult {
  stream: MediaStream | null
  error: { type: CameraErrorType; message: string } | null
}

export function checkCameraSupport(): CameraErrorType | null {
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    return 'not_supported'
  }
  if (window.isSecureContext === false) {
    return 'insecure_context'
  }
  return null
}

/** 打开摄像头。facingMode: 'user' 前置 / 'environment' 后置 */
export async function openCamera(
  video: HTMLVideoElement,
  facingMode: 'user' | 'environment' = 'user'
): Promise<OpenCameraResult> {
  const supportError = checkCameraSupport()
  if (supportError) {
    return { stream: null, error: { type: supportError, message: String(supportError) } }
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode,
        width: { ideal: 1280 },
        height: { ideal: 720 },
      },
      audio: false,
    })
    video.srcObject = stream
    await video.play().catch(() => undefined)
    return { stream, error: null }
  } catch (err) {
    const e = err as DOMException
    if (e.name === 'NotAllowedError' || e.name === 'SecurityError') {
      return { stream: null, error: { type: 'permission_denied', message: e.message } }
    }
    if (e.name === 'NotFoundError' || e.name === 'OverconstrainedError') {
      return { stream: null, error: { type: 'unavailable', message: e.message } }
    }
    return { stream: null, error: { type: 'unknown', message: e.message } }
  }
}

export function closeCamera(video: HTMLVideoElement | null, stream: MediaStream | null) {
  if (stream) {
    stream.getTracks().forEach((t) => t.stop())
  }
  if (video) {
    video.srcObject = null
  }
}
