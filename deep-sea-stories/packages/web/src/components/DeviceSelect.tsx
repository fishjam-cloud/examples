import type { DeviceItem } from '@fishjam-cloud/react-client';
import type { FC, PropsWithChildren } from 'react';
import { useI18n } from '@/contexts/Language';

import { Label } from './ui/label';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from './ui/select';

type DeviceSelectProps = {
	placeholder: string;
	devices: DeviceItem[];
	onSelectDevice: (deviceId: string) => void;
	defaultDevice: DeviceItem | null;
};

export const DeviceSelect: FC<PropsWithChildren<DeviceSelectProps>> = ({
	placeholder,
	devices,
	onSelectDevice,
	defaultDevice,
	children,
}) => {
	const { t } = useI18n();
	const filteredDevices = devices.filter(
		(device, idx) =>
			device.deviceId &&
			devices.findIndex(({ deviceId }) => deviceId === device.deviceId) === idx,
	);

	if (!filteredDevices.length) {
		return <Label>{t.join.noDevices}</Label>;
	}

	return (
		<Select
			onValueChange={onSelectDevice}
			defaultValue={defaultDevice?.deviceId}
		>
			<SelectTrigger>
				{children}
				<SelectValue placeholder={placeholder} />
			</SelectTrigger>
			<SelectContent>
				{filteredDevices.map((device) => (
					<SelectItem key={device.deviceId} value={device.deviceId}>
						{device.label}
					</SelectItem>
				))}
			</SelectContent>
		</Select>
	);
};
