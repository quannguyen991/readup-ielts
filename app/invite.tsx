import { Redirect } from 'expo-router';

/** Trang mời bạn cũ (thưởng gói Pro/Max, đã bỏ cùng gói trả phí). Việc mời bạn nay nằm trong Tủ quà. */
export default function InviteScreen() {
  return <Redirect href={'/gifts' as never} />;
}
