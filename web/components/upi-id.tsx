/** The UPI ID in full, easy to read and to hold and copy. It only breaks before the @ when it has to. */
export function UpiId({ upi }: { upi: string }) {
  const [id, bank] = upi.split("@");
  return <p className="upi-id"><span>UPI ID</span><b className="vpa">{id}<wbr />@{bank}</b></p>;
}
