import styles from './styles.module.css';
import { Controller } from 'react-hook-form';
import { ChevronDown, Search, MapPin, MapPinCheck } from 'lucide-react';
import { Form } from '@/components/ui/form';
import { Card } from '@/components/ui/card';
import { FormField } from '@/components/ui/field';
import { Button } from '@/components/ui/button';
import { DatePicker } from '@/components/ui/date-picker';
import { ALLOWED_TRAIN_DATES, CITIES } from '@/features/trains/trains.constants';
import { trainSearchSchema } from '@/features/trains/trains.validation';
import type { TrainSearchParams } from '@/features/trains/trains.types';
export function SearchForm({
  submit,
  route,
}: {
  route: TrainSearchParams;
  submit: (route: TrainSearchParams) => void;
}) {
  return (
    <Card className={styles.panel}>
      <Form
        validationSchema={trainSearchSchema}
        options={{ defaultValues: route, values: route }}
        handleSubmit={submit}
        className={styles.fields}
        aria-label="جستجوی قطار"
      >
        {({ register, control, formState: { errors } }) => (
          <>
            {(['from', 'to'] as const).map((name) => {
              const Icon = name === 'from' ? MapPin : MapPinCheck;
              return (
                <FormField
                  key={name}
                  label={name === 'from' ? 'مبدأ' : 'مقصد'}
                  error={errors[name]?.message}
                >
                  {(props) => (
                    <div className={styles.city}>
                      <Icon aria-hidden size={21} />
                      <select
                        {...props}
                        {...register(name, {
                          setValueAs: (value) => (value === '' ? undefined : Number(value)),
                        })}
                      >
                        {CITIES.map((city) => (
                          <option key={city.code} value={city.code}>
                            {city.label}
                          </option>
                        ))}
                      </select>
                      <ChevronDown aria-hidden size={18} />
                    </div>
                  )}
                </FormField>
              );
            })}
            <FormField label="تاریخ حرکت" error={errors.date?.message}>
              {(props) => (
                <Controller
                  control={control}
                  name="date"
                  render={({ field }) => (
                    <DatePicker
                      {...props}
                      {...field}
                      allowedDates={ALLOWED_TRAIN_DATES}
                      className={styles.date}
                      onChange={(day) => field.onChange(day ?? '')}
                    />
                  )}
                />
              )}
            </FormField>
            <Button type="submit" className={styles.submit}>
              <Search aria-hidden size={21} />
              جست‌وجو
            </Button>
          </>
        )}
      </Form>
    </Card>
  );
}
