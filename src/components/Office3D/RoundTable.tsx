'use client';

export default function RoundTable() {
  return (
    <group position={[0, 0, 0.5]}>
      <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.2, 0.1, 1.6]} />
        <meshStandardMaterial color="#EBE7E2" roughness={0.4} metalness={0.04} />
      </mesh>

      {[-1.28, 1.28].map((x, i) =>
        [-0.58, 0.58].map((z, j) => (
          <mesh key={`leg-${i}-${j}`} position={[x, 0.24, z]} castShadow>
            <cylinderGeometry args={[0.045, 0.055, 0.48, 10]} />
            <meshStandardMaterial color="#B8B3AC" roughness={0.5} />
          </mesh>
        ))
      )}

      <mesh position={[0, 0.63, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.82, 0.06, 0.42]} />
        <meshStandardMaterial color="#F8F6F3" roughness={0.25} />
      </mesh>

      <mesh position={[0, 0.7, 0]} castShadow>
        <boxGeometry args={[0.18, 0.14, 0.18]} />
        <meshStandardMaterial color="#D8D4CE" roughness={0.74} />
      </mesh>
      <mesh position={[0, 0.86, 0]} castShadow>
        <cylinderGeometry args={[0.03, 0.04, 0.24, 10]} />
        <meshStandardMaterial color="#9E9890" roughness={0.82} />
      </mesh>
      {[
        [-0.08, 0.98, 0.02],
        [0.08, 1.03, -0.02],
        [0.02, 1.12, 0.08],
      ].map(([x, y, z], index) => (
        <mesh key={`table-leaf-${index}`} position={[x, y, z]} rotation={[0, 0, index % 2 === 0 ? 0.45 : -0.45]} castShadow>
          <boxGeometry args={[0.18, 0.03, 0.09]} />
          <meshStandardMaterial color={index === 1 ? '#A0D499' : '#8CBF88'} roughness={0.84} />
        </mesh>
      ))}
    </group>
  );
}
